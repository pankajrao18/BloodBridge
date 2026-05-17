import User from '../model/User.js'

export const getAvailability = async (req, res) => {
  try {
    const { state, district, bloodGroup = '', component = '' } = req.query

    if (!state || !district) {
      return res.status(400).json({ success: false, message: 'State and district are required.' })
    }

    const normalizedState     = state.trim()
    const normalizedDistrict  = district.trim()
    const normalizedGroup     = bloodGroup.trim()
    const normalizedComponent = component.trim()

    const allCenters = await User.find({
      role:     'bloodbank',
      state:    new RegExp(`^${normalizedState}$`, 'i'),
      district: new RegExp(`^${normalizedDistrict}$`, 'i')
    })

    const centers = allCenters
      .map(center => ({
        id:        center._id,
        name:      center.name,
        state:     center.state,
        district:  center.district,
        address:   center.address,
        phone:     center.phone,
        inventory: (center.inventory || []).filter(item => {
          const matchesGroup     = normalizedGroup     === '' || item.bloodGroup === normalizedGroup
          const matchesComponent = normalizedComponent === '' || item.component  === normalizedComponent
          return matchesGroup && matchesComponent
        })
      }))
      .filter(center => center.inventory.length > 0)

    res.json({ success: true, total: centers.length, centers })
  } catch (error) {
    console.error('[Availability] Error:', error)
    res.status(500).json({ success: false, message: 'Failed to fetch availability' })
  }
}
