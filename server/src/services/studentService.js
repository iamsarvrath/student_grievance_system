import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import { databasePool } from '../config/database.js'
import { AppError } from '../utils/appError.js'
import { calculateDueAt, getSlaState } from './slaService.js'
import { createNotification } from './notificationService.js'
import { reopenGrievance as transitionReopen } from './grievanceWorkflowService.js'

const priorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
const statuses = ['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED']
const sortColumns = {
  newest: 'g.created_at DESC',
  oldest: 'g.created_at ASC',
  updated: 'g.updated_at DESC',
  priority: "FIELD(g.priority, 'URGENT', 'HIGH', 'MEDIUM', 'LOW'), g.created_at DESC",
}

async function getStudentByUserId(userId, connection = databasePool) {
  const [rows] = await connection.query(
    `SELECT s.id, s.user_id, s.student_id, s.course, s.branch, s.year, s.division, s.batch,
            u.first_name, u.last_name, u.email, u.phone
     FROM students s JOIN users u ON u.id = s.user_id
     WHERE s.user_id = ? AND u.is_active = TRUE LIMIT 1`,
    [userId],
  )
  if (!rows[0]) throw new AppError('Student profile not found.', 404)
  return rows[0]
}

export async function getDashboard(userId) {
  const student = await getStudentByUserId(userId)
  const [counts] = await databasePool.query(
    `SELECT
      COUNT(*) AS total,
      COALESCE(SUM(status = 'SUBMITTED'), 0) AS submitted,
      COALESCE(SUM(status = 'UNDER_REVIEW'), 0) AS underReview,
      COALESCE(SUM(status = 'IN_PROGRESS'), 0) AS inProgress,
      COALESCE(SUM(status = 'RESOLVED'), 0) AS resolved,
      COALESCE(SUM(status = 'CLOSED'), 0) AS closed,
      COALESCE(SUM(status = 'REOPENED'), 0) AS reopened
     FROM grievances WHERE student_id = ?`,
    [student.id],
  )
  const [recentGrievances] = await databasePool.query(
    `SELECT g.id, g.grievance_number AS grievanceNumber, g.title, g.priority, g.status,
            g.created_at AS submittedAt, g.updated_at AS updatedAt,
            c.name AS category, d.name AS department
     FROM grievances g JOIN categories c ON c.id = g.category_id JOIN departments d ON d.id = g.department_id
     WHERE g.student_id = ? ORDER BY g.updated_at DESC LIMIT 5`,
    [student.id],
  )
  return { statistics: counts[0], recentGrievances }
}

export async function getProfile(userId) {
  const student = await getStudentByUserId(userId)
  return {
    id: student.id,
    studentId: student.student_id,
    firstName: student.first_name,
    lastName: student.last_name,
    name: `${student.first_name} ${student.last_name}`,
    email: student.email,
    phone: student.phone,
    course: student.course,
    branch: student.branch,
    year: student.year,
    division: student.division,
    batch: student.batch,
  }
}

export async function updateProfile(userId, phone) {
  const student = await getStudentByUserId(userId)
  await databasePool.execute('UPDATE users SET phone = ? WHERE id = ?', [phone, userId])
  return getProfile(student.user_id)
}

export async function getCategories(departmentId) {
  const params = []
  let filter = 'WHERE c.is_active = TRUE AND d.is_active = TRUE'
  if (departmentId) {
    filter += ' AND c.department_id = ?'
    params.push(departmentId)
  }
  const [rows] = await databasePool.query(
    `SELECT c.id, c.name, c.description, c.department_id AS departmentId, d.name AS department
     FROM categories c JOIN departments d ON d.id = c.department_id ${filter} ORDER BY c.name`,
    params,
  )
  return rows
}

export async function getDepartments() {
  const [rows] = await databasePool.query(
    'SELECT id, name, description FROM departments WHERE is_active = TRUE ORDER BY name',
  )
  return rows
}

export async function listGrievances(userId, filters) {
  const student = await getStudentByUserId(userId)
  const conditions = ['g.student_id = ?']
  const params = [student.id]
  if (filters.search) {
    conditions.push('(g.grievance_number LIKE ? OR g.title LIKE ?)')
    params.push(`%${filters.search}%`, `%${filters.search}%`)
  }
  if (statuses.includes(filters.status)) {
    conditions.push('g.status = ?')
    params.push(filters.status)
  }
  if (priorities.includes(filters.priority)) {
    conditions.push('g.priority = ?')
    params.push(filters.priority)
  }
  if (Number.isInteger(filters.categoryId) && filters.categoryId > 0) {
    conditions.push('g.category_id = ?')
    params.push(filters.categoryId)
  }
  if (Number.isInteger(filters.departmentId) && filters.departmentId > 0) {
    conditions.push('g.department_id = ?')
    params.push(filters.departmentId)
  }
  if (filters.dateFrom) {
    conditions.push('DATE(g.created_at) >= ?')
    params.push(filters.dateFrom)
  }
  if (filters.dateTo) {
    conditions.push('DATE(g.created_at) <= ?')
    params.push(filters.dateTo)
  }
  const where = conditions.join(' AND ')
  const page = Math.max(1, Number(filters.page) || 1)
  const limit = Math.min(50, Math.max(1, Number(filters.limit) || 10))
  const offset = (page - 1) * limit
  const orderBy = sortColumns[filters.sort] || sortColumns.newest
  const [[totalRow]] = await databasePool.query(`SELECT COUNT(*) AS total FROM grievances g WHERE ${where}`, params)
  const [rows] = await databasePool.query(
    `SELECT g.id, g.grievance_number AS grievanceNumber, g.title, g.description, g.priority, g.status,
            g.created_at AS submittedAt, g.updated_at AS updatedAt, g.due_at AS dueAt, c.id AS categoryId, c.name AS category,
            d.id AS departmentId, d.name AS department
     FROM grievances g JOIN categories c ON c.id = g.category_id JOIN departments d ON d.id = g.department_id
     WHERE ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  )
  return { grievances: rows.map((grievance) => ({ ...grievance, ...getSlaState(grievance.priority, grievance.submittedAt, grievance.status, grievance.dueAt) })), pagination: { page, limit, total: Number(totalRow.total), totalPages: Math.ceil(Number(totalRow.total) / limit) } }
}

async function getOwnedGrievance(userId, grievanceId, connection = databasePool) {
  const student = await getStudentByUserId(userId, connection)
  const [rows] = await connection.query(
    `SELECT g.id, g.grievance_number AS grievanceNumber, g.title, g.description, g.priority, g.status,
            g.submitted_at AS submittedAt, g.assigned_at AS assignedAt, g.resolved_at AS resolvedAt,
            g.resolution_remark AS resolutionRemark, g.due_at AS dueAt,
            g.closed_at AS closedAt, g.created_at AS createdAt, g.updated_at AS updatedAt,
            c.id AS categoryId, c.name AS category, d.id AS departmentId, d.name AS department
     FROM grievances g JOIN categories c ON c.id = g.category_id JOIN departments d ON d.id = g.department_id
     WHERE g.id = ? AND g.student_id = ? LIMIT 1`,
    [grievanceId, student.id],
  )
  if (!rows[0]) throw new AppError('Grievance not found.', 404)
  return { student, grievance: rows[0] }
}

export async function getGrievanceDetails(userId, grievanceId) {
  const { grievance } = await getOwnedGrievance(userId, grievanceId)
  const [updates] = await databasePool.query(
    `SELECT gu.id, gu.old_status AS oldStatus, gu.new_status AS newStatus, gu.remark, gu.created_at AS createdAt,
            CONCAT(u.first_name, ' ', u.last_name) AS updatedBy
     FROM grievance_updates gu LEFT JOIN users u ON u.id = gu.updated_by
     WHERE gu.grievance_id = ? ORDER BY gu.created_at ASC, gu.id ASC`,
    [grievanceId],
  )
  const [comments] = await databasePool.query(
    `SELECT c.id, c.comment_text AS commentText, c.created_at AS createdAt,
            CONCAT(u.first_name, ' ', u.last_name) AS authorName, u.role AS authorRole
     FROM comments c JOIN users u ON u.id = c.user_id
     WHERE c.grievance_id = ? ORDER BY c.created_at ASC`,
    [grievanceId],
  )
  const [attachments] = await databasePool.query(
    `SELECT id, original_filename AS originalFilename, mime_type AS mimeType, file_size AS fileSize, created_at AS createdAt
     FROM attachments WHERE grievance_id = ? ORDER BY created_at ASC`,
    [grievanceId],
  )
  const [feedback] = await databasePool.query(
    `SELECT id, rating, comment, created_at AS createdAt, updated_at AS updatedAt FROM feedback WHERE grievance_id = ? LIMIT 1`,
    [grievanceId],
  )
  return { ...grievance, ...getSlaState(grievance.priority, grievance.submittedAt, grievance.status, grievance.dueAt), updates, comments, attachments, feedback: feedback[0] || null }
}

export async function createGrievance(userId, input, file) {
  const connection = await databasePool.getConnection()
  let storedPath
  try {
    await connection.beginTransaction()
    const student = await getStudentByUserId(userId, connection)
    if (!priorities.includes(input.priority)) throw new AppError('Invalid priority.', 400)
    const [categoryRows] = await connection.query(
      `SELECT c.id FROM categories c JOIN departments d ON d.id = c.department_id
       WHERE c.id = ? AND c.department_id = ? AND c.is_active = TRUE AND d.is_active = TRUE LIMIT 1`,
      [input.categoryId, input.departmentId],
    )
    if (!categoryRows[0]) throw new AppError('Category and department combination is invalid.', 400)
    const temporaryNumber = `GRV-${new Date().getFullYear()}-${Date.now()}-${crypto.randomInt(1000, 9999)}`
    const [result] = await connection.execute(
      `INSERT INTO grievances (grievance_number, student_id, category_id, department_id, title, description, priority, status, due_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'SUBMITTED', ?)`,
      [temporaryNumber, student.id, input.categoryId, input.departmentId, input.title.trim(), input.description.trim(), input.priority, calculateDueAt(input.priority)],
    )
    const grievanceNumber = `GRV-${new Date().getFullYear()}-${String(result.insertId).padStart(6, '0')}`
    await connection.execute('UPDATE grievances SET grievance_number = ? WHERE id = ?', [grievanceNumber, result.insertId])
    await connection.execute(
      `INSERT INTO grievance_updates (grievance_id, updated_by, old_status, new_status, remark)
       VALUES (?, ?, NULL, 'SUBMITTED', 'Grievance submitted by student.')`,
      [result.insertId, userId],
    )
    await createNotification(connection, {
      userId,
      grievanceId: result.insertId,
      title: 'Grievance submitted',
      message: `Your grievance ${grievanceNumber} has been submitted.`,
      type: 'GRIEVANCE_SUBMITTED',
    })
    if (file) {
      storedPath = file.path
      await connection.execute(
        `INSERT INTO attachments (grievance_id, uploaded_by, original_filename, stored_filename, file_path, mime_type, file_size)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [result.insertId, userId, file.originalname, file.filename, file.path, file.mimetype, file.size],
      )
    }
    await connection.commit()
    return getGrievanceDetails(userId, result.insertId)
  } catch (error) {
    try {
      await connection.rollback()
    } catch (rollbackError) {
      console.error('Failed to roll back grievance creation:', rollbackError)
    }
    if (storedPath) {
      try {
        await fs.unlink(storedPath)
      } catch (cleanupError) {
        console.error(`Failed to remove uploaded file "${storedPath}":`, cleanupError)
      }
    }
    throw error
  } finally {
    connection.release()
  }
}

export async function getUpdates(userId, grievanceId) {
  await getOwnedGrievance(userId, grievanceId)
  const [rows] = await databasePool.query(
    `SELECT gu.id, gu.old_status AS oldStatus, gu.new_status AS newStatus, gu.remark, gu.created_at AS createdAt,
            CONCAT(u.first_name, ' ', u.last_name) AS updatedBy
     FROM grievance_updates gu LEFT JOIN users u ON u.id = gu.updated_by
     WHERE gu.grievance_id = ? ORDER BY gu.created_at ASC, gu.id ASC`,
    [grievanceId],
  )
  return rows
}

export async function getComments(userId, grievanceId) {
  await getOwnedGrievance(userId, grievanceId)
  const [rows] = await databasePool.query(
    `SELECT c.id, c.comment_text AS commentText, c.created_at AS createdAt,
            CONCAT(u.first_name, ' ', u.last_name) AS authorName, u.role AS authorRole
     FROM comments c JOIN users u ON u.id = c.user_id WHERE c.grievance_id = ? ORDER BY c.created_at ASC`,
    [grievanceId],
  )
  return rows
}

export async function addComment(userId, grievanceId, commentText) {
  const { grievance } = await getOwnedGrievance(userId, grievanceId)
  if (grievance.status === 'CLOSED') throw new AppError('Comments cannot be added to a closed grievance.', 400)
  await databasePool.execute('INSERT INTO comments (grievance_id, user_id, comment_text) VALUES (?, ?, ?)', [grievanceId, userId, commentText.trim()])
  return getComments(userId, grievanceId)
}

export async function reopenGrievance(userId, grievanceId, reason) {
  await transitionReopen(grievanceId, userId, 'STUDENT', reason)
  return getGrievanceDetails(userId, grievanceId)
}

export async function getFeedback(userId, grievanceId) {
  const { grievance } = await getOwnedGrievance(userId, grievanceId)
  const [rows] = await databasePool.query('SELECT id, rating, comment, created_at AS createdAt, updated_at AS updatedAt FROM feedback WHERE grievance_id = ? LIMIT 1', [grievance.id])
  return rows[0] || null
}

export async function addFeedback(userId, grievanceId, rating, comment) {
  const { student, grievance } = await getOwnedGrievance(userId, grievanceId)
  if (!['RESOLVED', 'CLOSED'].includes(grievance.status)) throw new AppError('Feedback is available after resolution.', 400)
  try {
    await databasePool.execute('INSERT INTO feedback (grievance_id, student_id, rating, comment) VALUES (?, ?, ?, ?)', [grievanceId, student.id, rating, comment?.trim() || null])
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw new AppError('Feedback has already been submitted for this grievance.', 409)
    throw error
  }
  return getFeedback(userId, grievanceId)
}

export async function getNotifications(userId) {
  const [rows] = await databasePool.query(
    `SELECT n.id, n.title, n.message, n.type, n.is_read AS isRead, n.grievance_id AS grievanceId, n.created_at AS createdAt
     FROM notifications n JOIN users u ON u.id = n.user_id WHERE n.user_id = ? ORDER BY n.created_at DESC`,
    [userId],
  )
  return rows
}

export async function markNotificationRead(userId, notificationId) {
  const [result] = await databasePool.execute('UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?', [notificationId, userId])
  if (!result.affectedRows) throw new AppError('Notification not found.', 404)
  return { id: Number(notificationId), isRead: true }
}

export async function markAllNotificationsRead(userId) {
  await databasePool.execute('UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE', [userId])
  return { userId: Number(userId), isRead: true }
}
