import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import http from 'http'
import { Server } from 'socket.io'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import morgan from 'morgan'

import authRoutes         from './routes/authRoutes.js'
import requestRoutes      from './routes/requestRoutes.js'
import donorRoutes        from './routes/donorRoutes.js'
import statsRoutes        from './routes/statsRoutes.js'
import aiRoutes           from './routes/aiRoutes.js'
import availabilityRoutes from './routes/availabilityRoutes.js'
import campRoutes         from './routes/campRoutes.js'
import otpRoutes          from './routes/otpRoutes.js'
import User               from './model/User.js'
import { BLOOD_CENTERS }  from './data/bloodCenters.js'
import bcrypt             from 'bcryptjs'
import { errorHandler }   from './middleware/errorHandler.js'

dotenv.config()

const requiredEnv = ['MONGO_URI', 'JWT_SECRET']
const missingEnv  = requiredEnv.filter((key) => !process.env[key])
if (missingEnv.length > 0) {
  console.error(`Missing required environment variables: ${missingEnv.join(', ')}`)
  process.exit(1)
}

const app    = express()
const server = http.createServer(app)
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000'

// CORS must be registered before rate limiting so OPTIONS preflight never gets blocked
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true)
    if (
      origin === FRONTEND_URL ||
      origin === 'http://localhost:3000' ||
      origin === 'http://127.0.0.1:3000' ||
      /\.vercel\.app$/.test(origin)
    ) return cb(null, true)
    cb(new Error(`CORS: origin ${origin} not allowed`))
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true, limit: '10kb' }))

// express-mongo-sanitize mutates req.query which is read-only in Express 5,
// so we inline a manual NoSQL-injection sanitiser instead
app.use((req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    const sanitize = (obj) => {
      for (const key of Object.keys(obj)) {
        if (key.startsWith('$') || key.includes('.')) {
          delete obj[key]
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
          sanitize(obj[key])
        }
      }
    }
    sanitize(req.body)
  }
  next()
})

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' }
})
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many login attempts, please try again in 15 minutes.' }
})
app.use('/api', globalLimiter)
app.use('/api/auth/login',    authLimiter)
app.use('/api/auth/register', authLimiter)

if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'))

const io = new Server(server, {
  cors: {
    origin: (origin, cb) => {
      if (!origin || /\.vercel\.app$/.test(origin) || origin === FRONTEND_URL)
        return cb(null, true)
      cb(new Error('CORS blocked'))
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
})

app.get('/', (req, res) => {
  res.json({ message: 'BloodBridge API running', version: '2.0.0', status: 'healthy', timestamp: new Date().toISOString() })
})

app.use('/api/auth',         authRoutes)
app.use('/api/requests',     requestRoutes)
app.use('/api/donors',       donorRoutes)
app.use('/api/stats',        statsRoutes)
app.use('/api/ai',           aiRoutes)
app.use('/api/availability', availabilityRoutes)
app.use('/api/camps',        campRoutes)
app.use('/api/otp',          otpRoutes)

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
})
app.use(errorHandler)

// Each user joins a Socket.io room by their userId so we can target them directly
io.on('connection', (socket) => {
  socket.on('join', (userId) => socket.join(userId))
  socket.on('disconnect', () => {})
})
app.set('io', io)

// Seed blood bank accounts on first run so the app has real data immediately
const seedDatabase = async () => {
  try {
    const count = await User.countDocuments({ role: 'bloodbank' })
    if (count === 0) {
      const defaultPassword = await bcrypt.hash('password123', 12)
      const bloodBanks = BLOOD_CENTERS.map((center) => ({
        name:        center.name,
        email:       `contact@${center.name.replace(/\s+/g, '').toLowerCase()}.com`,
        password:    defaultPassword,
        role:        'bloodbank',
        state:       center.state,
        district:    center.district,
        address:     center.address,
        phone:       `91${Math.floor(10000000 + Math.random() * 90000000)}`,
        inventory:   center.inventory,
        isAvailable: true
      }))
      await User.insertMany(bloodBanks)
      console.log(`[Seed] Inserted ${bloodBanks.length} blood banks`)
    }
  } catch (err) {
    console.error('[Seed] Error:', err)
  }
}

// Runs every hour to mark donors unavailable once their availability window closes
const startAvailabilityCleanup = () => {
  setInterval(async () => {
    try {
      const result = await User.updateMany(
        { availableTo: { $lt: new Date() }, isAvailable: true },
        { $set: { isAvailable: false } }
      )
      if (result.modifiedCount > 0) {
        console.log(`[Cleanup] Marked ${result.modifiedCount} donors unavailable`)
      }
    } catch (error) {
      console.error('[Cleanup] Error:', error)
    }
  }, 60 * 60 * 1000)
}

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('[DB] Connected to MongoDB')
    await seedDatabase()
    startAvailabilityCleanup()
  })
  .catch((err) => {
    console.error('[DB] Connection error:', err.message)
  })

server.listen(process.env.PORT || 5000, () => {
  console.log(`[Server] Running on port ${process.env.PORT || 5000} | ENV: ${process.env.NODE_ENV || 'development'}`)
})
