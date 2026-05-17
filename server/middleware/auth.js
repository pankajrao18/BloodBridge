import jwt from 'jsonwebtoken'

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]

  if (!token) {
    return res.status(401).json({ message: 'no token, access denied' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch (err) {
    console.error('JWT verification failed:', err.message)
    res.status(401).json({ message: 'invalid token' })
  }
}

export default auth
