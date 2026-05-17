const isAdmin = (req, res, next) => {
  if (req.user.role !== 'bloodbank') {
    return res.status(403).json({ message: 'access denied: requires facility authorization' })
  }
  next()
}

export default isAdmin
