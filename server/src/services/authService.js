import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { databasePool } from '../config/database.js'
import { env } from '../config/env.js'
import { AppError } from '../utils/appError.js'
import { sanitizeUser } from '../utils/sanitizeUser.js'

const userSelect = `
  SELECT u.id, u.first_name, u.last_name, u.email, u.password_hash, u.role,
         u.phone, u.is_active, s.student_id, o.employee_id
  FROM users u
  LEFT JOIN students s ON s.user_id = u.id
  LEFT JOIN officers o ON o.user_id = u.id
`

export async function findUserByEmail(email) {
  const [rows] = await databasePool.query(`${userSelect} WHERE LOWER(u.email) = LOWER(?) LIMIT 1`, [email])
  return rows[0] || null
}

export async function findUserById(id) {
  const [rows] = await databasePool.query(`${userSelect} WHERE u.id = ? LIMIT 1`, [id])
  return rows[0] || null
}

export function createAuthToken(user) {
  if (!env.jwtSecret) {
    throw new AppError('Authentication is not configured.', 503)
  }

  return jwt.sign({ userId: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  })
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: env.jwtCookieMaxAge,
    path: '/',
  }
}

export async function registerStudent(input) {
  const passwordHash = await bcrypt.hash(input.password, env.bcryptRounds)
  const connection = await databasePool.getConnection()

  try {
    await connection.beginTransaction()

    const [existingUsers] = await connection.query('SELECT id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1', [input.email])
    if (existingUsers.length > 0) {
      throw new AppError('An account with this email already exists.', 409)
    }

    const [existingStudents] = await connection.query('SELECT id FROM students WHERE student_id = ? LIMIT 1', [input.studentId])
    if (existingStudents.length > 0) {
      throw new AppError('An account with this student ID already exists.', 409)
    }

    const [userResult] = await connection.execute(
      `INSERT INTO users (first_name, last_name, email, password_hash, role, phone)
       VALUES (?, ?, ?, ?, 'STUDENT', ?)`,
      [input.firstName, input.lastName, input.email, passwordHash, input.phone || null],
    )

    await connection.execute(
      `INSERT INTO students (user_id, student_id, course, branch, year, division, batch)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userResult.insertId, input.studentId, input.course || null, input.branch || null, input.year || null, input.division || null, input.batch || null],
    )

    await connection.commit()
    const user = await findUserById(userResult.insertId)
    return sanitizeUser(user)
  } catch (error) {
    try {
      await connection.rollback()
    } catch (rollbackError) {
      console.error('Failed to roll back student registration:', rollbackError)
    }
    if (error.code === 'ER_DUP_ENTRY') {
      throw new AppError('Email or student ID is already registered.', 409)
    }
    throw error
  } finally {
    connection.release()
  }
}

export async function authenticateUser(email, password) {
  const user = await findUserByEmail(email)
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError('Invalid email or password.', 401)
  }
  if (!user.is_active) {
    throw new AppError('This account is inactive. Please contact support.', 403)
  }
  return user
}

export async function getCurrentUser(id) {
  const user = await findUserById(id)
  if (!user || !user.is_active) return null
  return user
}
