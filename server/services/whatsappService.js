import twilio from 'twilio'

const accountSid = process.env.TWILIO_ACCOUNT_SID
const authToken  = process.env.TWILIO_AUTH_TOKEN
const fromNumber = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886'

// Lazy-initialise the Twilio client — only created when credentials exist.
let client = null
const getClient = () => {
  if (!accountSid || !authToken || accountSid === 'YOUR_TWILIO_ACCOUNT_SID') {
    console.warn('[WhatsApp] Twilio not configured — messages will be logged to console only.')
    return null
  }
  if (!client) client = twilio(accountSid, authToken)
  return client
}

// Convert a 10-digit Indian number to "whatsapp:+91XXXXXXXXXX" format
const toWhatsAppAddress = (phone) => {
  const cleaned = String(phone).replace(/\D/g, '')
  const e164    = cleaned.startsWith('91') ? `+${cleaned}` : `+91${cleaned}`
  return `whatsapp:${e164}`
}

// Core send function. Logs to console in dev mode when Twilio isn't configured,
// so you can verify the message content without actually spending API credits.
export const sendWhatsApp = async (to, body) => {
  const waTo     = toWhatsAppAddress(to)
  const twClient = getClient()

  if (!twClient) {
    console.log(`[WhatsApp DEV] To: ${waTo}\n${body}\n`)
    return { sid: 'dev-mode', status: 'logged' }
  }

  try {
    const msg = await twClient.messages.create({ from: fromNumber, to: waTo, body })
    console.log(`[WhatsApp] Sent → ${waTo} | SID: ${msg.sid}`)
    return msg
  } catch (err) {
    // Don't let a WhatsApp failure crash a blood request — just log it
    console.error(`[WhatsApp] Failed → ${waTo}:`, err.message)
    return null
  }
}


// ── Message templates ─────────────────────────────────────────────────────────
// Each function wraps sendWhatsApp with a specific, pre-written message.
// Keeping templates here makes it easy to update wording in one place.

export const sendOTP = (phone, otp) =>
  sendWhatsApp(phone,
    `🩸 *BloodBridge OTP Verification*\n\nYour one-time password is:\n\n*${otp}*\n\nValid for 10 minutes. Do NOT share this with anyone.\n\n_If you didn't request this, just ignore this message._`
  )

export const sendWelcome = (phone, name) =>
  sendWhatsApp(phone,
    `🎉 *Welcome to BloodBridge, ${name}!*\n\nYour account is verified and ready. You're now part of a network that saves lives every day.\n\n🩸 Every drop counts. Thank you for joining!`
  )

// Sent to compatible donors when a new blood request comes in near them
export const sendDonorBloodRequestAlert = (phone, donorName, bloodGroup, city, requesterName) =>
  sendWhatsApp(phone,
    `🚨 *Urgent Blood Request — BloodBridge*\n\nHello ${donorName},\n\n*${requesterName}* urgently needs *${bloodGroup}* blood in *${city}*.\n\nYour blood group is compatible! Log in to BloodBridge and accept the request to save a life.\n\n👉 ${process.env.FRONTEND_URL || 'http://localhost:3000'}/login\n\n_Thank you for being a hero._ 🙏`
  )

// Sent to the patient/caretaker the moment a donor agrees to help —
// includes the donor's phone so they can coordinate directly
export const sendDonorAcceptedNotification = (phone, requesterName, donorName, donorPhone, bloodGroup) =>
  sendWhatsApp(phone,
    `✅ *Blood Request Accepted — BloodBridge*\n\nHello ${requesterName},\n\nGreat news! A donor has agreed to help you.\n\n🩸 *Blood Group:* ${bloodGroup}\n👤 *Donor Name:* ${donorName}\n📞 *Donor Phone:* +91${donorPhone}\n\nPlease coordinate with the donor directly. Wishing you a speedy recovery!\n\n_— BloodBridge Team_`
  )

// Called when a blood bank marks a donation as used — lets the donor know
// their gift made a real difference to a real person
export const sendBloodUsedToDonor = (phone, donorName, receiverName, bloodGroup, hospital, city) =>
  sendWhatsApp(phone,
    `💖 *Your Blood Saved a Life — BloodBridge*\n\nDear ${donorName},\n\nYour *${bloodGroup}* blood donation was used to help someone in need.\n\n👤 *Recipient:* ${receiverName}\n🏥 *Hospital:* ${hospital}, ${city}\n\nBecause of YOU, someone gets to live another day. You are a true hero!\n\n🙏 Thank you from the entire BloodBridge community.`
  )

export const sendCampRegistrationConfirmation = (phone, organizerName, campTitle, date, venue) =>
  sendWhatsApp(phone,
    `🏕️ *Camp Registered — BloodBridge*\n\nHello ${organizerName},\n\nYour donation camp is live!\n\n📋 *Camp:* ${campTitle}\n📅 *Date:* ${date}\n📍 *Venue:* ${venue}\n\nManage it at ${process.env.FRONTEND_URL || 'http://localhost:3000'}/camps\n\n_Thank you for organising a life-saving event!_ 🙏`
  )
