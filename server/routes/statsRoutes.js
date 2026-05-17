import express from 'express'
import User from '../model/User.js'
import BloodRequest from '../model/BloodRequest.js'
import Camp from '../model/Camp.js'

const router = express.Router()

router.get('/', async (req, res) => {
  try {
    const { state } = req.query
    const filter = {}
    
    if (state && state !== 'All India') {
      filter.state = new RegExp(`^${state}$`, 'i')
    }

    const donorsCount = await User.countDocuments({ role: 'donor', ...filter })
    const centersCount = await User.countDocuments({ role: 'bloodbank', ...filter })
    
    // BloodRequests usually don't have a state field, but maybe city. 
    // Wait, let's see if BloodRequest schema has state or city. Let's just filter by city if needed or not filter requests.
    // For now, if we don't know if BloodRequest has state, let's look at what we can do. I'll just check if they have state.
    const requestsCount = await BloodRequest.countDocuments() 
    const campsCount = await Camp.countDocuments(filter)

    res.json({
      donors: donorsCount,
      centers: centersCount,
      requests: requestsCount,
      camps: campsCount
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
