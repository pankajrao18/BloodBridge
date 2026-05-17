import User from '../model/User.js'
import { GoogleGenerativeAI } from '@google/generative-ai'

// Standard blood type compatibility — who can receive from whom
const COMPATIBILITY_MATRIX = {
  'A+':  ['A+', 'A-', 'O+', 'O-'],
  'A-':  ['A-', 'O-'],
  'B+':  ['B+', 'B-', 'O+', 'O-'],
  'B-':  ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  'AB-': ['A-', 'B-', 'AB-', 'O-'],
  'O+':  ['O+', 'O-'],
  'O-':  ['O-']
}

const availabilityFilter = (now) => ({
  $or: [
    { availableFrom: null, availableTo: null },
    { availableFrom: null, availableTo: { $gte: now } },
    { availableFrom: { $lte: now }, availableTo: null },
    { availableFrom: { $lte: now }, availableTo: { $gte: now } }
  ]
})

export const shortlistDonors = async (req, res) => {
  try {
    const { bloodGroup, city, urgency, message } = req.body

    if (!bloodGroup || !city) {
      return res.status(400).json({ message: 'bloodGroup and city are required' })
    }

    const now = new Date()
    const allAvailableDonors = await User.find({
      role: 'donor',
      isAvailable: true,
      city: { $regex: new RegExp(`^${city}$`, 'i') },
      ...availabilityFilter(now)
    }).select('name email bloodGroup phone city availableFrom availableTo')

    if (allAvailableDonors.length === 0) {
      return res.status(200).json({
        success: true,
        aiMessage: `No available donors found in ${city} for blood group ${bloodGroup}. Please try expanding your search area or contact nearby blood banks.`,
        shortlistedDonors: [],
        isMock: false
      })
    }

    const compatibleBloodGroups = COMPATIBILITY_MATRIX[bloodGroup] || [bloodGroup]
    const compatibleDonors = allAvailableDonors.filter(d => compatibleBloodGroups.includes(d.bloodGroup))

    // Score donors: exact match > universal donor (O-) > other compatible types
    const priorityDonors = compatibleDonors
      .map(donor => ({
        ...donor.toObject(),
        priority: donor.bloodGroup === bloodGroup ? 3 :
                  donor.bloodGroup === 'O-'       ? 2 : 1,
        availabilityDays: donor.availableTo
          ? Math.ceil((new Date(donor.availableTo) - now) / (1000 * 60 * 60 * 24))
          : null
      }))
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 5)

    let aiMessage = ''
    let isMock    = true

    if (process.env.GEMINI_API_KEY) {
      try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

        const prompt = `
          You are an AI assistant for a Blood Bank matchmaking system.
          We have a ${urgency} requirement for ${bloodGroup} blood in ${city}.
          Additional notes from the request: ${message || 'None'}
          
          We found ${priorityDonors.length} compatible donors:
          ${priorityDonors.map((d, i) => `${i + 1}. ${d.name} (${d.bloodGroup})`).join('\n')}
          
          Write a short, professional, urgent message (max 3-4 sentences) summarizing this match. State the facts clearly with no placeholders or generic greetings.
        `
        const result = await model.generateContent(prompt)
        aiMessage = result.response.text()
        isMock = false
      } catch (err) {
        console.error('[AI] Gemini failed, using fallback:', err.message)
        aiMessage = generateFallbackResponse(bloodGroup, city, urgency, message, priorityDonors)
      }
    } else {
      aiMessage = generateFallbackResponse(bloodGroup, city, urgency, message, priorityDonors)
    }

    return res.status(200).json({
      success: true,
      aiMessage,
      shortlistedDonors: priorityDonors,
      isMock,
      totalCompatible: compatibleDonors.length,
      totalAvailable:  allAvailableDonors.length
    })

  } catch (error) {
    console.error('[AI] Unexpected error:', error)
    res.status(500).json({ success: false, message: 'Failed to process AI matching', error: error.message })
  }
}

function generateFallbackResponse(bloodGroup, city, urgency, message, donors) {
  const urgencyText = urgency === 'critical' ? 'CRITICAL' : urgency === 'urgent' ? 'URGENT' : 'ROUTINE'
  let response = `${urgencyText} blood request received for ${bloodGroup} in ${city}.\n\n`

  if (donors.length === 0) {
    response += `No compatible donors currently available. Please:\n`
    response += `• Contact nearby blood banks immediately\n`
    response += `• Consider emergency blood drives\n`
    response += `• Check with regional blood services\n`
  } else {
    response += `Found ${donors.length} compatible donor(s). Top recommendations:\n\n`
    donors.slice(0, 3).forEach((donor, i) => {
      const label = donor.priority === 3 ? 'Perfect Match' : donor.priority === 2 ? 'Universal Donor' : 'Compatible'
      response += `${i + 1}. ${donor.name} (${donor.bloodGroup}) - ${label}\n`
    })
    response += `\nPlease contact these donors immediately for ${urgencyText.toLowerCase()} assistance.`
  }

  if (message) response += `\n\nAdditional notes: ${message}`

  return response
}
