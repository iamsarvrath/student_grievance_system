import { validationResult } from 'express-validator'
import { AppError } from '../utils/appError.js'

export function handleValidationErrors(request, response, next) {
  const errors = validationResult(request)
  if (!errors.isEmpty()) {
    return next(new AppError('Please correct the highlighted fields.', 400, errors.array().map((error) => ({
      field: error.path,
      message: error.msg,
    }))))
  }
  next()
}
