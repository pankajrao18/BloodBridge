import express from 'express'
import { register, login, getProfile, updateAvailability } from '../controller/authController.js'
import auth from '../middleware/auth.js'

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.get('/profile', auth, getProfile)
router.put('/availability', auth, updateAvailability)

export default router
