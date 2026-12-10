import fs from 'node:fs/promises'

export function errorHandler(error, request, response, next) {
  if (response.headersSent) return next(error)

  const isMalformedJson = error.type === 'entity.parse.failed'
  const statusCode = error.statusCode || error.status || (error.name === 'MulterError' || isMalformedJson ? 400 : 500)
  const message = statusCode === 500
    ? 'An unexpected server error occurred.'
    : isMalformedJson
      ? 'Invalid JSON request body.'
      : error.message

  if (statusCode === 500) {
    console.error(error)
  }
  if (request.file?.path) {
    fs.unlink(request.file.path).catch((cleanupError) => {
      console.error(`Failed to remove uploaded file "${request.file.path}":`, cleanupError)
    })
  }

  response.status(statusCode).json({
    success: false,
    message,
    ...(error.details?.length ? { errors: error.details } : {}),
  })
}
