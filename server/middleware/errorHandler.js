export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = true
  }
}

export const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500
  const message = err.isOperational ? err.message : 'Internal Server Error'
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.url} → ${status}: ${err.message}`)
  res.status(status).json({ success: false, message })
}
