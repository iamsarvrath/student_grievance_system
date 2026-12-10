import { databasePool } from '../config/database.js'
import { getSlaState } from './slaService.js'
import { getNotifications, markNotificationRead } from './studentService.js'
import { AppError } from '../utils/appError.js'

async function getOfficerByUserId(userId) {
  const [rows] = await databasePool.query(
    `SELECT o.id, o.user_id AS userId, o.employee_id AS employeeId, o.designation, o.department_id AS departmentId,
            d.name AS department, u.first_name AS firstName, u.last_name AS lastName, u.email, u.phone, u.is_active AS isActive
     FROM officers o JOIN users u ON u.id = o.user_id JOIN departments d ON d.id = o.department_id
     WHERE o.user_id = ? AND u.is_active = TRUE LIMIT 1`,
    [userId],
  )
  if (!rows[0]) throw new AppError('Officer profile not found.', 404)
  return rows[0]
}

function listWhere(officerId, query) {
  const conditions = ['g.assigned_officer_id = ?']
  const params = [officerId]
  if (query.search) { conditions.push('(g.grievance_number LIKE ? OR g.title LIKE ?)'); params.push(`%${query.search}%`, `%${query.search}%`) }
  if (query.status) { conditions.push('g.status = ?'); params.push(query.status) }
  if (query.priority) { conditions.push('g.priority = ?'); params.push(query.priority) }
  if (query.categoryId) { conditions.push('g.category_id = ?'); params.push(Number(query.categoryId)) }
  if (query.overdue === 'true') { conditions.push("g.status NOT IN ('RESOLVED', 'CLOSED') AND g.due_at < CURRENT_TIMESTAMP") }
  return { where: conditions.join(' AND '), params }
}

export async function getDashboard(userId) {
  const officer = await getOfficerByUserId(userId)
  const [[statistics]] = await databasePool.query(
    `SELECT COUNT(*) AS assigned,
      COALESCE(SUM(status = 'UNDER_REVIEW'), 0) AS pendingReview,
      COALESCE(SUM(status = 'IN_PROGRESS'), 0) AS inProgress,
      COALESCE(SUM(status = 'RESOLVED'), 0) AS resolved,
      COALESCE(SUM(status = 'CLOSED'), 0) AS closed,
      COALESCE(SUM(status = 'REOPENED'), 0) AS reopened,
      COALESCE(SUM(status NOT IN ('RESOLVED', 'CLOSED') AND due_at < CURRENT_TIMESTAMP), 0) AS overdue
     FROM grievances WHERE assigned_officer_id = ?`,
    [officer.id],
  )
  const [recent] = await databasePool.query(
    `SELECT g.id, g.grievance_number AS grievanceNumber, g.title, g.priority, g.status, g.created_at AS submittedAt,
            g.due_at AS dueAt, c.name AS category, d.name AS department, CONCAT(u.first_name, ' ', u.last_name) AS studentName
     FROM grievances g JOIN categories c ON c.id = g.category_id JOIN departments d ON d.id = g.department_id
     JOIN students s ON s.id = g.student_id JOIN users u ON u.id = s.user_id
     WHERE g.assigned_officer_id = ? ORDER BY g.updated_at DESC LIMIT 8`,
    [officer.id],
  )
  return { statistics, recentGrievances: recent.map((item) => ({ ...item, ...getSlaState(item.priority, item.submittedAt, item.status, item.dueAt) })) }
}

export async function listGrievances(userId, query) {
  const officer = await getOfficerByUserId(userId)
  const { where, params } = listWhere(officer.id, query)
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10))
  const sort = query.sort === 'oldest' ? 'g.created_at ASC' : query.sort === 'priority' ? "FIELD(g.priority, 'URGENT', 'HIGH', 'MEDIUM', 'LOW'), g.created_at DESC" : query.sort === 'dueSoon' ? 'g.due_at ASC' : 'g.created_at DESC'
  const [[total]] = await databasePool.query(`SELECT COUNT(*) AS total FROM grievances g WHERE ${where}`, params)
  const [rows] = await databasePool.query(
    `SELECT g.id, g.grievance_number AS grievanceNumber, g.title, g.priority, g.status, g.created_at AS submittedAt,
            g.assigned_at AS assignedAt, g.due_at AS dueAt, c.name AS category, d.name AS department,
            CONCAT(u.first_name, ' ', u.last_name) AS studentName
     FROM grievances g JOIN categories c ON c.id = g.category_id JOIN departments d ON d.id = g.department_id
     JOIN students s ON s.id = g.student_id JOIN users u ON u.id = s.user_id
     WHERE ${where} ORDER BY ${sort} LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit],
  )
  return { grievances: rows.map((item) => ({ ...item, ...getSlaState(item.priority, item.submittedAt, item.status, item.dueAt) })), pagination: { page, limit, total: Number(total.total), totalPages: Math.ceil(Number(total.total) / limit) } }
}

async function getAssignedGrievance(userId, grievanceId) {
  const officer = await getOfficerByUserId(userId)
  const [rows] = await databasePool.query(
    `SELECT g.id, g.grievance_number AS grievanceNumber, g.title, g.description, g.priority, g.status,
            g.submitted_at AS submittedAt, g.assigned_at AS assignedAt, g.resolved_at AS resolvedAt, g.closed_at AS closedAt,
            g.resolution_remark AS resolutionRemark, g.due_at AS dueAt, g.updated_at AS updatedAt,
            c.name AS category, d.name AS department, CONCAT(u.first_name, ' ', u.last_name) AS studentName,
            s.student_id AS studentId, u.email AS studentEmail
     FROM grievances g JOIN categories c ON c.id = g.category_id JOIN departments d ON d.id = g.department_id
     JOIN students s ON s.id = g.student_id JOIN users u ON u.id = s.user_id
     WHERE g.id = ? AND g.assigned_officer_id = ? LIMIT 1`,
    [grievanceId, officer.id],
  )
  if (!rows[0]) throw new AppError('Grievance not found.', 404)
  return rows[0]
}

export async function getDetails(userId, grievanceId) {
  const grievance = await getAssignedGrievance(userId, grievanceId)
  const [updates] = await databasePool.query(
    `SELECT gu.id, gu.old_status AS oldStatus, gu.new_status AS newStatus, gu.remark, gu.created_at AS createdAt,
            CONCAT(u.first_name, ' ', u.last_name) AS updatedBy, u.role AS updatedByRole
     FROM grievance_updates gu LEFT JOIN users u ON u.id = gu.updated_by WHERE gu.grievance_id = ? ORDER BY gu.created_at, gu.id`,
    [grievanceId],
  )
  const [comments] = await databasePool.query(
    `SELECT c.id, c.comment_text AS commentText, c.created_at AS createdAt,
            CONCAT(u.first_name, ' ', u.last_name) AS authorName, u.role AS authorRole
     FROM comments c JOIN users u ON u.id = c.user_id WHERE c.grievance_id = ? ORDER BY c.created_at`,
    [grievanceId],
  )
  const [attachments] = await databasePool.query('SELECT id, original_filename AS originalFilename, mime_type AS mimeType, file_size AS fileSize, created_at AS createdAt FROM attachments WHERE grievance_id = ?', [grievanceId])
  return { ...grievance, ...getSlaState(grievance.priority, grievance.submittedAt, grievance.status, grievance.dueAt), updates, comments, attachments }
}

export async function addComment(userId, grievanceId, commentText) {
  await getAssignedGrievance(userId, grievanceId)
  await databasePool.execute('INSERT INTO comments (grievance_id, user_id, comment_text) VALUES (?, ?, ?)', [grievanceId, userId, commentText.trim()])
  return getDetails(userId, grievanceId)
}

export async function getProfile(userId) {
  const officer = await getOfficerByUserId(userId)
  return { ...officer, name: `${officer.firstName} ${officer.lastName}` }
}

export async function updateProfile(userId, phone) {
  await getOfficerByUserId(userId)
  await databasePool.execute('UPDATE users SET phone = ? WHERE id = ?', [phone, userId])
  return getProfile(userId)
}

export { getNotifications, markNotificationRead }
