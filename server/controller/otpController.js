import crypto from 'crypto'
import { sendOTPEmail } from '../services/emailService.js'

// OTPs are stored in memory keyed by email address.
// Each entry holds the OTP, when it expires, and how many wrong guesses were made.
// For production at scale, swap this Map for Redis.
const otpStore = new Map()

const OTP_EXPIRY_MS = 10 * 60 * 1000 // valid for 10 minutes
const MAX_ATTEMPTS  = 5               // lock out after 5 wrong guesses

// Clean up expired OTP entries every 15 minutes so the Map stays lean
setInterval(() => {
  const now = Date.now()
  for (const [key, val] of otpStore.entries()) {
    if (val.expiresAt < now) otpStore.delete(key)
  }
}, 15 * 60 * 1000)


// POST /api/otp/send
// Generates a fresh 6-digit OTP and sends it to the user's email.
export const sendOTPHandler = async (req, res) => {
  try {
    const { email } = req.body
    if (!email || !email.includes('@')) {
      return res.status(400).json({ message: 'A valid email address is required' })
    }

    const key = email.trim().toLowerCase()
    const otp = crypto.randomInt(100000, 999999).toString()

    otpStore.set(key, {
      otp,
      expiresAt: Date.now() + OTP_EXPIRY_MS,
      attempts:  0
    })

    await sendOTPEmail(key, otp)

    console.log(`[OTP] Sent to ${key}`)
    res.json({ message: 'OTP sent successfully to your email address', email: key })

  } catch (err) {
    console.error('[OTP] Send error:', err)
    res.status(500).json({ message: 'Failed to send OTP. Please try again.' })
  }
}


// POST /api/otp/verify
// Checks the OTP the user typed against what we stored.
// After 5 wrong attempts the record is deleted — they must request a new OTP.
export const verifyOTPHandler = (req, res) => {
  try {
    const { email, otp } = req.body
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP are required' })

    const key    = email.trim().toLowerCase()
    const record = otpStore.get(key)

    if (!record) {
      return res.status(400).json({ message: 'OTP not found or expired. Please request a new one.' })
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(key)
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' })
    }

    record.attempts += 1
    if (record.attempts > MAX_ATTEMPTS) {
      otpStore.delete(key)
      return res.status(429).json({ message: 'Too many incorrect attempts. Please request a new OTP.' })
    }

    if (record.otp !== String(otp).trim()) {
      return res.status(400).json({
        message: `Incorrect OTP. ${MAX_ATTEMPTS - record.attempts} attempts remaining.`
      })
    }

    // Delete the record so the same OTP can't be reused
    otpStore.delete(key)
    res.json({ message: 'Email verified successfully', verified: true })

  } catch (err) {
    console.error('[OTP] Verify error:', err)
    res.status(500).json({ message: 'Verification failed. Please try again.' })
  }
}
