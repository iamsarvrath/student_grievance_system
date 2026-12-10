import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { getCurrentUser } from '../services/authService.js'
import { AppError } from '../utils/appError.js'

export async function authenticate(request, response, next) {
  try {
    const token = request.cookies[env.cookieName]
    if (!token) throw new AppError('Authentication required.', 401)

    const payload = jwt.verify(token, env.jwtSecret)
    const user = await getCurrentUser(payload.userId)
    if (!user) throw new AppError('Authentication required.', 401)

    request.user = user
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid or expired authentication token.', 401))
    }
    next(error)
  }
}

export async function optionalAuthenticate(request, response, next) {
  try {
    const token = request.cookies[env.cookieName]
    if (!token) return next()

    const payload = jwt.verify(token, env.jwtSecret)
    request.user = await getCurrentUser(payload.userId)
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      return next()
    }
    next(error)
  }
}
