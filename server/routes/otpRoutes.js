import express from 'express'
import { sendOTPHandler, verifyOTPHandler } from '../controller/otpController.js'
import rateLimit from 'express-rate-limit'

const router = express.Router()

// Strict rate limit: max 5 OTP requests per IP per 15 minutes
const otpSendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many OTP requests. Please wait 15 minutes before trying again.' }
})

router.post('/send',   otpSendLimiter, sendOTPHandler)
router.post('/verify', verifyOTPHandler)

export default router

