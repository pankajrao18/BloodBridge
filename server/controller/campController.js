import Camp from '../model/Camp.js'

export const getCamps = async (req, res) => {
  try {
    const { state, district, date } = req.query
    const filter = {}

    if (state)    filter.state    = new RegExp(`^${state}$`, 'i')
    if (district) filter.district = new RegExp(`^${district}$`, 'i')
    if (date) {
      const queryDate = new Date(date)
      const nextDate  = new Date(queryDate)
      nextDate.setDate(queryDate.getDate() + 1)
      filter.date = { $gte: queryDate, $lt: nextDate }
    }

    const filteredCamps = await Camp.find(filter).sort({ date: 1 })
    res.json({ camps: filteredCamps })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch camps' })
  }
}

export const createCamp = async (req, res) => {
  try {
    const { organizerName, state, district, date, description, contactPhone, contactEmail, venue } = req.body

    if (!organizerName || !state || !district || !date || !description || !contactPhone || !venue) {
      return res.status(400).json({ error: 'All camp fields are required including contact phone and exact venue.' })
    }

    const newCamp = new Camp({
      title:         `${organizerName} Donation Camp`,
      organizerName,
      state,
      district,
      venue,
      date:          new Date(date),
      time:          'To be confirmed',
      status:        'Pending Approval',
      description,
      contactPhone,
      contactEmail,
      createdBy:     req.user.userId || req.user.id
    })

    await newCamp.save()
    res.status(201).json({ message: 'Camp submitted successfully.', camp: newCamp })
  } catch (error) {
    res.status(500).json({ error: 'Failed to create camp' })
  }
}

export const deleteCamp = async (req, res) => {
  try {
    const { id }   = req.params
    const userId   = req.user.userId || req.user.id
    const camp     = await Camp.findById(id)

    if (!camp) return res.status(404).json({ error: 'Camp not found' })

    // Only the creator or an admin can delete a camp
    if (camp.createdBy.toString() !== userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You do not have permission to delete this camp' })
    }

    await Camp.findByIdAndDelete(id)
    res.json({ message: 'Camp deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete camp' })
  }
}
