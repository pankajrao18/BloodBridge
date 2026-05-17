import nodemailer from 'nodemailer'

// Build the transporter lazily so we don't crash if email isn't configured.
let transporter = null
const getTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || process.env.EMAIL_USER === 'YOUR_GMAIL_ADDRESS') {
    console.warn('[Email] Gmail not configured — emails will be logged to console only.')
    return null
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS  // Gmail App Password (not your login password)
      }
    })
  }
  return transporter
}

// Core send function.  Logs to console in dev when Gmail isn't configured.
export const sendEmail = async ({ to, subject, html, text }) => {
  const t = getTransporter()
  if (!t) {
    console.log(`[Email DEV] To: ${to}\nSubject: ${subject}\n${text || ''}\n`)
    return { messageId: 'dev-mode' }
  }
  try {
    const info = await t.sendMail({
      from: `"BloodBridge 🩸" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text
    })
    console.log(`[Email] Sent → ${to} | ID: ${info.messageId}`)
    return info
  } catch (err) {
    console.error(`[Email] Failed → ${to}:`, err.message)
    return null
  }
}


// ── Email templates ────────────────────────────────────────────────────────────

export const sendOTPEmail = (email, otp) =>
  sendEmail({
    to: email,
    subject: 'BloodBridge — Your OTP Verification Code',
    text: `Your BloodBridge OTP is: ${otp}\n\nValid for 10 minutes. Do NOT share this with anyone.`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:480px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb">
        <div style="background:#8b0000;padding:28px 32px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:24px;font-weight:900;letter-spacing:-0.5px">🩸 BloodBridge</h1>
        </div>
        <div style="padding:36px 32px;text-align:center">
          <p style="color:#374151;font-size:15px;font-weight:600;margin-bottom:8px">Your One-Time Password</p>
          <div style="background:#fef2f2;border:2px dashed #fca5a5;border-radius:12px;padding:24px;margin:20px 0">
            <span style="font-size:40px;font-weight:900;letter-spacing:12px;color:#8b0000">${otp}</span>
          </div>
          <p style="color:#6b7280;font-size:13px;margin:0">Valid for <strong>10 minutes</strong>. Do NOT share this with anyone.</p>
        </div>
        <div style="background:#f9fafb;padding:16px 32px;text-align:center;border-top:1px solid #e5e7eb">
          <p style="color:#9ca3af;font-size:12px;margin:0">If you didn't request this, just ignore this email.</p>
        </div>
      </div>
    `
  })

export const sendWelcomeEmail = (email, name) =>
  sendEmail({
    to: email,
    subject: `Welcome to BloodBridge, ${name}! 🎉`,
    text: `Hi ${name},\n\nWelcome to BloodBridge! Your account is verified and ready. You're now part of a network that saves lives every day.\n\nEvery drop counts. Thank you for joining!\n\n— BloodBridge Team`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:480px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb">
        <div style="background:#8b0000;padding:28px 32px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:24px;font-weight:900;letter-spacing:-0.5px">🩸 BloodBridge</h1>
        </div>
        <div style="padding:36px 32px">
          <h2 style="color:#111827;font-size:22px;font-weight:900;margin:0 0 12px">Welcome, ${name}! 🎉</h2>
          <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 16px">Your account is verified and ready. You're now part of a community that saves lives every single day.</p>
          <p style="color:#6b7280;font-size:14px;line-height:1.6;margin:0">🩸 <strong>Every drop counts.</strong> Thank you for joining BloodBridge.</p>
        </div>
        <div style="background:#f9fafb;padding:16px 32px;text-align:center;border-top:1px solid #e5e7eb">
          <p style="color:#9ca3af;font-size:12px;margin:0">— The BloodBridge Team</p>
        </div>
      </div>
    `
  })
