import BloodRequest from '../model/BloodRequest.js'
import User from '../model/User.js'
import { sendDonorBloodRequestAlert, sendDonorAcceptedNotification } from '../services/whatsappService.js'

// Same helper used in authController — marks a donor unavailable once their
// availability window has passed, so stale donors don't show up in searches.
const checkAndUpdateExpiredAvailability = async (user) => {
  const now = new Date()
  if (user.availableFrom && user.availableTo && now > user.availableTo) {
    user.isAvailable = false
    await user.save()
    console.log(`[Requests] Donor ${user.email} window closed — marked unavailable`)
    return true
  }
  return false
}

// Builds a MongoDB $or filter that covers all valid availability combinations:
// no dates set, only an end date, only a start date, or a full window.
const availabilityFilter = (now) => ({
  $or: [
    { availableFrom: null, availableTo: null },
    { availableFrom: null, availableTo: { $gte: now } },
    { availableFrom: { $lte: now }, availableTo: null },
    { availableFrom: { $lte: now }, availableTo: { $gte: now } }
  ]
})


// POST /api/requests  (requires JWT)
// Creates a blood request, finds compatible donors in the same city,
// and notifies them via Socket.io and WhatsApp simultaneously.
export const createRequest = async (req, res) => {
  try {
    const { bloodGroup, urgency, message, city } = req.body

    if (!bloodGroup || !city) {
      return res.status(400).json({ message: 'bloodGroup and city are required' })
    }

    const request = await BloodRequest.create({
      bloodGroup,
      urgency: urgency || 'normal',
      message,
      city,
      requestedBy: req.user.id
    })

    const compatibleGroups = getCompatibleGroups(bloodGroup)
    const now = new Date()

    // Find donors who are compatible and currently available in that city
    let donors = await User.find({
      bloodGroup: { $in: compatibleGroups },
      role: 'donor',
      isAvailable: true,
      city: { $regex: new RegExp(`^${city}$`, 'i') },
      ...availabilityFilter(now)
    })

    // Double-check each donor — their window might have just expired
    const validDonors = []
    for (const donor of donors) {
      await checkAndUpdateExpiredAvailability(donor)
      if (donor.isAvailable) validDonors.push(donor)
    }
    donors = validDonors

    const io = req.app.get('io')
    const requester = await User.findById(req.user.id).select('name')
    const requesterName = requester?.name || 'Someone'

    donors.forEach(donor => {
      io.to(donor._id.toString()).emit('newRequest', {
        message: `Blood request for ${bloodGroup} in ${city} — urgency: ${urgency || 'normal'}`,
        request
      })
      if (donor.phone) {
        sendDonorBloodRequestAlert(donor.phone, donor.name, bloodGroup, city, requesterName)
      }
    })

    // Also notify blood banks so they can track demand
    const admins = await User.find({ role: 'bloodbank' })
    admins.forEach(admin => {
      io.to(admin._id.toString()).emit('newRequest', {
        message: `New request: ${bloodGroup} in ${city} (urgency: ${urgency || 'normal'})`,
        request
      })
    })

    res.status(201).json({ message: 'Request created', request, donorsNotified: donors.length })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}


// Who can donate to whom — standard blood type compatibility chart
function getCompatibleGroups(bloodGroup) {
  const compatibility = {
    'A+':  ['A+', 'A-', 'O+', 'O-'],
    'A-':  ['A-', 'O-'],
    'B+':  ['B+', 'B-', 'O+', 'O-'],
    'B-':  ['B-', 'O-'],
    'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    'AB-': ['A-', 'B-', 'AB-', 'O-'],
    'O+':  ['O+', 'O-'],
    'O-':  ['O-']
  }
  return compatibility[bloodGroup] || [bloodGroup]
}


// GET /api/requests  (requires JWT)
export const getAllRequests = async (req, res) => {
  try {
    const requests = await BloodRequest.find()
      .populate('requestedBy', 'name email phone')
      .sort({ createdAt: -1 })
    res.status(200).json(requests)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}


// PUT /api/requests/:id/accept  (requires JWT)
// Donor accepts an open request. We validate compatibility, lock the request,
// then tell the patient via Socket.io + WhatsApp (including the donor's phone).
export const acceptRequest = async (req, res) => {
  try {
    const requestId = req.params.id
    const donorId   = req.user.id

    const request = await BloodRequest.findById(requestId)
    if (!request) return res.status(404).json({ message: 'Request not found' })

    if (request.status !== 'open') {
      return res.status(400).json({ message: 'Request is no longer available' })
    }

    const compatibleGroups = getCompatibleGroups(request.bloodGroup)
    const donor = await User.findById(donorId)

    if (!donor || !compatibleGroups.includes(donor.bloodGroup)) {
      return res.status(400).json({ message: 'You are not compatible for this blood type' })
    }

    await checkAndUpdateExpiredAvailability(donor)

    if (!donor.isAvailable) {
      return res.status(400).json({ message: 'You are currently not available for donation' })
    }

    const now = new Date()
    if (donor.availableFrom && donor.availableTo) {
      if (now < donor.availableFrom || now > donor.availableTo) {
        return res.status(400).json({ message: 'You are not available during this time period' })
      }
    }

    request.status     = 'accepted'
    request.acceptedBy = donorId
    request.acceptedAt = new Date()
    await request.save()

    const io        = req.app.get('io')
    const requester = await User.findById(request.requestedBy)

    if (requester) {
      io.to(requester._id.toString()).emit('requestAccepted', {
        message: `Your blood request for ${request.bloodGroup} has been accepted by ${donor.name}`,
        request
      })

      // Send the donor's contact details so the patient can reach out directly
      if (requester.phone) {
        sendDonorAcceptedNotification(
          requester.phone,
          requester.name,
          donor.name,
          donor.phone || 'N/A',
          request.bloodGroup
        )
      }
    }

    const bloodbanks = await User.find({ role: 'bloodbank' })
    bloodbanks.forEach(bb => {
      io.to(bb._id.toString()).emit('requestAccepted', {
        message: `Blood request ${request.bloodGroup} in ${request.city} has been accepted`,
        request
      })
    })

    res.status(200).json({ message: 'Request accepted successfully', request })

  } catch (err) {
    console.error('[Requests] Accept error:', err)
    res.status(500).json({ message: 'Failed to accept request' })
  }
}


// PUT /api/requests/:id  (admin only) — change status manually
export const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body
    if (!status) return res.status(400).json({ message: 'status is required' })

    const request = await BloodRequest.findByIdAndUpdate(req.params.id, { status }, { new: true })
    if (!request) return res.status(404).json({ message: 'Request not found' })

    res.status(200).json({ message: 'Status updated', request })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}


// DELETE /api/requests/:id  (admin only)
export const deleteRequest = async (req, res) => {
  try {
    const request = await BloodRequest.findByIdAndDelete(req.params.id)
    if (!request) return res.status(404).json({ message: 'Request not found' })
    res.status(200).json({ message: 'Request deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
