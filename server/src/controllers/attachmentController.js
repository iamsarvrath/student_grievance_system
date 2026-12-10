import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { databasePool } from '../config/database.js'
import { AppError } from '../utils/appError.js'

const uploadRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..', 'uploads')

export async function downloadAttachment(request, response) {
  const attachmentId = Number(request.params.id)
  const [rows] = await databasePool.query(
    `SELECT a.original_filename AS originalFilename, a.file_path AS filePath,
            s.user_id AS studentUserId, o.user_id AS officerUserId
     FROM attachments a JOIN grievances g ON g.id = a.grievance_id
     JOIN students s ON s.id = g.student_id
     LEFT JOIN officers o ON o.id = g.assigned_officer_id
     WHERE a.id = ? LIMIT 1`,
    [attachmentId],
  )
  const attachment = rows[0]
  const allowed = attachment && (request.user.role === 'ADMIN' || (request.user.role === 'STUDENT' && attachment.studentUserId === request.user.id) || (request.user.role === 'OFFICER' && attachment.officerUserId === request.user.id))
  if (!allowed) throw new AppError('Attachment not found.', 404)

  const absolutePath = path.resolve(attachment.filePath)
  if (!absolutePath.startsWith(`${uploadRoot}${path.sep}`)) throw new AppError('Attachment not found.', 404)
  try { await fs.access(absolutePath) } catch { throw new AppError('Attachment file is unavailable.', 404) }
  response.download(absolutePath, attachment.originalFilename)
}
