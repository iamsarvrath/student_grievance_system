import bcrypt from 'bcrypt'
import { databasePool } from '../config/database.js'
import { AppError } from '../utils/appError.js'
import { env } from '../config/env.js'
import { getSlaState } from './slaService.js'

export async function getDashboard() {
  const [[statistics]] = await databasePool.query(
    `SELECT COUNT(*) AS total,
      COALESCE(SUM(status = 'SUBMITTED'), 0) AS submitted,
      COALESCE(SUM(status = 'UNDER_REVIEW'), 0) AS underReview,
      COALESCE(SUM(status = 'ASSIGNED'), 0) AS assigned,
      COALESCE(SUM(status = 'IN_PROGRESS'), 0) AS inProgress,
      COALESCE(SUM(status = 'RESOLVED'), 0) AS resolved,
      COALESCE(SUM(status = 'CLOSED'), 0) AS closed,
      COALESCE(SUM(status = 'REOPENED'), 0) AS reopened,
      COALESCE(SUM(status NOT IN ('RESOLVED', 'CLOSED') AND due_at < CURRENT_TIMESTAMP), 0) AS overdue
     FROM grievances`,
  )
  const [recent] = await databasePool.query(
    `SELECT g.id, g.grievance_number AS grievanceNumber, g.title, g.priority, g.status, g.created_at AS submittedAt,
            g.due_at AS dueAt, c.name AS category, d.name AS department, CONCAT(u.first_name, ' ', u.last_name) AS studentName
     FROM grievances g JOIN categories c ON c.id = g.category_id JOIN departments d ON d.id = g.department_id
     JOIN students s ON s.id = g.student_id JOIN users u ON u.id = s.user_id ORDER BY g.updated_at DESC LIMIT 10`,
  )
  return { statistics, recentGrievances: recent.map((item) => ({ ...item, ...getSlaState(item.priority, item.submittedAt, item.status, item.dueAt) })) }
}

export async function listUsers(query = {}) {
  const params = []
  const conditions = ['1 = 1']
  if (query.search) { conditions.push('(CONCAT(first_name, \' \', last_name) LIKE ? OR email LIKE ?)'); params.push(`%${query.search}%`, `%${query.search}%`) }
  if (query.role) { conditions.push('role = ?'); params.push(query.role) }
  if (query.active === 'true' || query.active === 'false') { conditions.push('is_active = ?'); params.push(query.active === 'true') }
  const [rows] = await databasePool.query(`SELECT id, first_name AS firstName, last_name AS lastName, email, role, phone, is_active AS isActive, created_at AS createdAt FROM users WHERE ${conditions.join(' AND ')} ORDER BY created_at DESC`, params)
  return rows
}

export async function setUserActive(userId, isActive) {
  const [result] = await databasePool.execute('UPDATE users SET is_active = ? WHERE id = ?', [Boolean(isActive), userId])
  if (!result.affectedRows) throw new AppError('User not found.', 404)
  return { id: Number(userId), isActive: Boolean(isActive) }
}

export async function listStudents(query = {}) {
  const params = []
  const conditions = ['1 = 1']
  if (query.search) { conditions.push('(s.student_id LIKE ? OR CONCAT(u.first_name, \' \', u.last_name) LIKE ? OR u.email LIKE ?)'); params.push(`%${query.search}%`, `%${query.search}%`, `%${query.search}%`) }
  const [rows] = await databasePool.query(
    `SELECT s.id, s.user_id AS userId, s.student_id AS studentId, CONCAT(u.first_name, ' ', u.last_name) AS name, u.email, u.is_active AS isActive,
            s.course, s.branch, s.year, s.division, s.batch FROM students s JOIN users u ON u.id = s.user_id
     WHERE ${conditions.join(' AND ')} ORDER BY u.created_at DESC`, params,
  )
  return rows
}

export async function listOfficers() {
  const [rows] = await databasePool.query(
    `SELECT o.id, o.employee_id AS employeeId, CONCAT(u.first_name, ' ', u.last_name) AS name, u.email,
            o.designation, d.id AS departmentId, d.name AS department, u.is_active AS isActive
     FROM officers o JOIN users u ON u.id = o.user_id JOIN departments d ON d.id = o.department_id ORDER BY u.first_name`,
  )
  return rows
}

export async function createOfficer(input) {
  const hash = await bcrypt.hash(input.temporaryPassword, env.bcryptRounds)
  const connection = await databasePool.getConnection()
  try {
    await connection.beginTransaction()
    const [duplicate] = await connection.query('SELECT id FROM users WHERE email = ? UNION SELECT id FROM officers WHERE employee_id = ?', [input.email, input.employeeId])
    if (duplicate.length) throw new AppError('Email or employee ID already exists.', 409)
    const [user] = await connection.execute('INSERT INTO users (first_name, last_name, email, password_hash, role) VALUES (?, ?, ?, ?, \'OFFICER\')', [input.firstName, input.lastName, input.email, hash])
    await connection.execute('INSERT INTO officers (user_id, employee_id, department_id, designation) VALUES (?, ?, ?, ?)', [user.insertId, input.employeeId, input.departmentId, input.designation])
    await connection.commit()
    return { id: Number(user.insertId), email: input.email, employeeId: input.employeeId }
  } catch (error) {
    try {
      await connection.rollback()
    } catch (rollbackError) {
      console.error('Failed to roll back officer creation:', rollbackError)
    }
    if (error.code === 'ER_DUP_ENTRY') {
      throw new AppError('Email or employee ID already exists.', 409)
    }
    throw error
  } finally {
    connection.release()
  }
}

export async function setOfficerActive(officerId, isActive) {
  const [result] = await databasePool.execute('UPDATE users u JOIN officers o ON o.user_id = u.id SET u.is_active = ? WHERE o.id = ?', [Boolean(isActive), officerId])
  if (!result.affectedRows) throw new AppError('Officer not found.', 404)
  return { id: Number(officerId), isActive: Boolean(isActive) }
}

export async function listDepartments() {
  const [rows] = await databasePool.query('SELECT id, name, description, is_active AS isActive FROM departments ORDER BY name')
  return rows
}

export async function createDepartment(input) {
  try { const [result] = await databasePool.execute('INSERT INTO departments (name, description) VALUES (?, ?)', [input.name.trim(), input.description?.trim() || null]); return { id: Number(result.insertId), name: input.name.trim() } } catch (error) { if (error.code === 'ER_DUP_ENTRY') throw new AppError('Department already exists.', 409); throw error }
}

export async function updateDepartment(id, input) {
  const [result] = await databasePool.execute('UPDATE departments SET name = ?, description = ?, is_active = ? WHERE id = ?', [input.name.trim(), input.description?.trim() || null, input.isActive !== false, id])
  if (!result.affectedRows) throw new AppError('Department not found.', 404)
  return { id: Number(id) }
}

export async function listCategories() {
  const [rows] = await databasePool.query('SELECT c.id, c.name, c.description, c.department_id AS departmentId, d.name AS department, c.is_active AS isActive FROM categories c JOIN departments d ON d.id = c.department_id ORDER BY c.name')
  return rows
}

export async function createCategory(input) {
  try { const [result] = await databasePool.execute('INSERT INTO categories (name, description, department_id) VALUES (?, ?, ?)', [input.name.trim(), input.description?.trim() || null, input.departmentId]); return { id: Number(result.insertId), name: input.name.trim() } } catch (error) { if (error.code === 'ER_DUP_ENTRY') throw new AppError('Category already exists for this department.', 409); throw error }
}

export async function updateCategory(id, input) {
  const [result] = await databasePool.execute('UPDATE categories SET name = ?, description = ?, department_id = ?, is_active = ? WHERE id = ?', [input.name.trim(), input.description?.trim() || null, input.departmentId, input.isActive !== false, id])
  if (!result.affectedRows) throw new AppError('Category not found.', 404)
  return { id: Number(id) }
}

export async function listAllGrievances(query = {}) {
  const params = []
  const conditions = ['1 = 1']
  if (query.search) { conditions.push('(g.grievance_number LIKE ? OR g.title LIKE ?)'); params.push(`%${query.search}%`, `%${query.search}%`) }
  if (query.status) { conditions.push('g.status = ?'); params.push(query.status) }
  if (query.priority) { conditions.push('g.priority = ?'); params.push(query.priority) }
  const [rows] = await databasePool.query(
    `SELECT g.id, g.grievance_number AS grievanceNumber, g.title, g.priority, g.status, g.created_at AS submittedAt,
            g.due_at AS dueAt, c.name AS category, d.name AS department, CONCAT(su.first_name, ' ', su.last_name) AS studentName,
            CONCAT(ou.first_name, ' ', ou.last_name) AS officerName
     FROM grievances g JOIN categories c ON c.id = g.category_id JOIN departments d ON d.id = g.department_id
     JOIN students s ON s.id = g.student_id JOIN users su ON su.id = s.user_id
     LEFT JOIN officers o ON o.id = g.assigned_officer_id LEFT JOIN users ou ON ou.id = o.user_id
     WHERE ${conditions.join(' AND ')} ORDER BY g.updated_at DESC`, params,
  )
  return rows.map((item) => ({ ...item, ...getSlaState(item.priority, item.submittedAt, item.status, item.dueAt) }))
}

export async function getProfile(userId) {
  const [rows] = await databasePool.query('SELECT id, first_name AS firstName, last_name AS lastName, email, role, phone FROM users WHERE id = ?', [userId])
  if (!rows[0]) throw new AppError('Admin profile not found.', 404)
  return { ...rows[0], name: `${rows[0].firstName} ${rows[0].lastName}` }
}
