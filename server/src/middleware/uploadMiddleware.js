import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import multer from 'multer'
import { AppError } from '../utils/appError.js'

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const allowedTypes = new Map([
  ['application/pdf', '.pdf'],
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['application/msword', '.doc'],
  ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.docx'],
])

const storage = multer.diskStorage({
  destination: path.join(serverRoot, 'uploads'),
  filename: (request, file, callback) => callback(null, `${Date.now()}-${crypto.randomUUID()}${allowedTypes.get(file.mimetype) || ''}`),
})

export const grievanceUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (request, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) return callback(new AppError('Only PDF, JPG, PNG, DOC and DOCX files are allowed.', 400))
    callback(null, true)
  },
})
