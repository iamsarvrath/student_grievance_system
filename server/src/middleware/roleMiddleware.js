import { AppError } from '../utils/appError.js'

export function authorizeRoles(...allowedRoles) {
  return (request, response, next) => {
    if (!request.user) return next(new AppError('Authentication required.', 401))
    if (!allowedRoles.includes(request.user.role)) {
      return next(new AppError('You do not have permission to access this resource.', 403))
    }
    next()
  }
}
