import User from '../model/User.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { sendWelcomeEmail } from '../services/emailService.js'

// Donors set an availability window (availableFrom → availableTo).
// This helper auto-marks them unavailable once that window closes,
// so we don't keep showing expired donors in search results.
const checkAndUpdateExpiredAvailability = async (user) => {
  const now = new Date()
  if (user.availableFrom && user.availableTo && now > user.availableTo) {
    user.isAvailable = false
    await user.save()
    console.log(`[Auth] Donor ${user.email} availability window closed — marked unavailable`)
    return true
  }
  return false
}

// Simple in-memory brute-force guard: tracks failed login attempts per
// email + IP. In a real production setup you'd move this to Redis.
const loginAttempts = new Map()
const MAX_ATTEMPTS  = 5
const LOCKOUT_TIME  = 15 * 60 * 1000 // 15 minutes

// Prune stale entries every 5 minutes so the Map doesn't grow forever.
setInterval(() => {
  const now = Date.now()
  for (const [key, data] of loginAttempts.entries()) {
    if (now - data.lastAttempt > LOCKOUT_TIME) loginAttempts.delete(key)
  }
}, 5 * 60 * 1000)

const validateEmail    = (email)    => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const validatePassword = (password) => password && password.length >= 6
const sanitizeInput    = (input)    => typeof input === 'string' ? input.trim().toLowerCase() : input


// POST /api/auth/register
// Creates a new user account, signs a JWT, and fires off a WhatsApp welcome.
export const register = async (req, res) => {
  try {
    const { name, email, password, role, bloodGroup, phone, city } = req.body

    const errors = []
    if (!name?.trim())    errors.push('Name is required')
    if (!email?.trim())   errors.push('Email is required')
    if (!validateEmail(email))    errors.push('Invalid email format')
    if (!validatePassword(password)) errors.push('Password must be at least 6 characters')
    if (!role || !['donor', 'bloodbank', 'patient', 'caretaker'].includes(role)) {
      errors.push('Valid role is required')
    }
    if (!phone?.trim()) errors.push('Phone number is required')
    if (!city?.trim())  errors.push('City is required')

    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors })
    }

    const existingUser = await User.findOne({ email: sanitizeInput(email) }).select('_id')
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists with this email' })
    }

    const saltRounds     = parseInt(process.env.BCRYPT_ROUNDS) || 12
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    const user = await User.create({
      name:       name.trim(),
      email:      sanitizeInput(email),
      password:   hashedPassword,
      role,
      bloodGroup: bloodGroup?.trim() || '',
      phone:      phone.trim(),
      city:       city.trim()
    })

    const token = jwt.sign(
      { id: user._id, userId: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    const userResponse = user.toObject()
    delete userResponse.password

    console.log(`[Auth] New user: ${user.email} (${user.role})`)

    // Say hello via email — runs in background, never blocks the response
    if (user.email) sendWelcomeEmail(user.email, user.name)

    res.status(201).json({ message: 'Registration successful', user: userResponse, token })

  } catch (err) {
    console.error('[Auth] Registration error:', err)
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Email already exists' })
    }
    res.status(500).json({ message: 'Registration failed. Please try again.' })
  }
}


// POST /api/auth/login
// Validates credentials, enforces brute-force lockout, returns a fresh JWT.
export const login = async (req, res) => {
  try {
    const { email, password } = req.body
    const clientIP   = req.ip || req.connection.remoteAddress
    const attemptKey = `${sanitizeInput(email)}_${clientIP}`
    const attempts   = loginAttempts.get(attemptKey) || { count: 0, lastAttempt: 0 }

    // Lock the account for 15 minutes after too many wrong passwords
    if (attempts.count >= MAX_ATTEMPTS && Date.now() - attempts.lastAttempt < LOCKOUT_TIME) {
      const remaining = Math.ceil((LOCKOUT_TIME - (Date.now() - attempts.lastAttempt)) / 60000)
      return res.status(429).json({ message: `Too many failed attempts. Try again in ${remaining} minutes.` })
    }

    if (!email?.trim() || !password?.trim()) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const user = await User.findOne({ email: sanitizeInput(email) }).select('+password')

    const recordFailure = () => loginAttempts.set(attemptKey, { count: attempts.count + 1, lastAttempt: Date.now() })

    if (!user) {
      recordFailure()
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      recordFailure()
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    loginAttempts.delete(attemptKey)

    const token = jwt.sign(
      { id: user._id, userId: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    const userResponse = user.toObject()
    delete userResponse.password

    console.log(`[Auth] Login: ${user.email} (${user.role})`)

    res.json({ message: 'Login successful', user: userResponse, token })

  } catch (err) {
    console.error('[Auth] Login error:', err)
    res.status(500).json({ message: 'Login failed. Please try again.' })
  }
}


// GET /api/auth/profile  (requires JWT)
// Returns the logged-in user's data and silently fixes any expired availability.
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id
    const user   = await User.findById(userId).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })

    await checkAndUpdateExpiredAvailability(user)

    res.status(200).json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}


// PUT /api/auth/availability  (requires JWT)
// Lets a donor toggle availability and optionally set date-range windows.
export const updateAvailability = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id
    const { isAvailable, availableFrom, availableTo } = req.body

    const user = await User.findById(userId)
    if (!user) return res.status(404).json({ message: 'User not found' })

    await checkAndUpdateExpiredAvailability(user)

    if (typeof isAvailable === 'boolean') user.isAvailable = isAvailable
    if (availableFrom) user.availableFrom = new Date(availableFrom)
    if (availableTo)   user.availableTo   = new Date(availableTo)

    if (user.availableFrom && user.availableTo && user.availableFrom > user.availableTo) {
      return res.status(400).json({ message: 'availableFrom must be before availableTo' })
    }

    // Setting dates implies the donor is available during that window
    if (availableFrom || availableTo) user.isAvailable = true

    await user.save()

    const userObj = user.toObject()
    delete userObj.password

    res.status(200).json({ message: 'Availability updated', user: userObj })
  } catch (err) {
    console.error('[Auth] Update availability error:', err)
    res.status(500).json({ message: err.message })
  }
}
