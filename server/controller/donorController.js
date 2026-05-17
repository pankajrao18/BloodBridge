import User from '../model/User.js'

export const getAllDonors = async (req, res) => {
  try {
    const donors = await User.find({ role: 'donor' }).select('-password').sort({ createdAt: -1 })
    res.status(200).json(donors)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const toggleAvailability = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ message: 'user not found' })
    }
    user.isAvailable = !user.isAvailable
    await user.save()

    const userObj = user.toObject()
    delete userObj.password

    res.status(200).json({ message: 'availability updated', user: userObj })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
