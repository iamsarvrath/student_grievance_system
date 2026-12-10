import { randomBytes } from 'node:crypto'
import bcrypt from 'bcrypt'
import { databasePool } from '../src/config/database.js'
import { env } from '../src/config/env.js'

const demoEmails = [
  'student.dev@vit.edu',
  'student2.dev@vit.edu',
  'student3.dev@vit.edu',
  'student4.dev@vit.edu',
  'student5.dev@vit.edu',
  'officer.dev@vit.edu',
  'officer2.dev@vit.edu',
  'officer3.dev@vit.edu',
]

let connection
let transactionStarted = false
const rotatedAccounts = []

try {
  connection = await databasePool.getConnection()
  await connection.beginTransaction()
  transactionStarted = true
  const [users] = await connection.query(
    'SELECT id, email, role FROM users WHERE email IN (?) ORDER BY email FOR UPDATE',
    [demoEmails],
  )

  if (users.length !== demoEmails.length) {
    throw new Error('Expected all seeded demo student/officer accounts. Run the demo seed before rotating passwords.')
  }

  for (const user of users) {
    const password = randomBytes(24).toString('base64url')
    const passwordHash = await bcrypt.hash(password, env.bcryptRounds)
    await connection.execute('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, user.id])
    rotatedAccounts.push({ email: user.email, role: user.role, password })
  }

  await connection.commit()
  transactionStarted = false
  console.log('Demo account passwords rotated. Save these one-time credentials privately:')
  for (const account of rotatedAccounts) {
    console.log(`${account.role} ${account.email}: ${account.password}`)
  }
} catch (error) {
  if (connection && transactionStarted) {
    try {
      await connection.rollback()
    } catch (rollbackError) {
      console.error('Failed to roll back demo password rotation:', rollbackError.message)
    }
  }
  console.error('Failed to rotate demo passwords:', error.message)
  process.exitCode = 1
} finally {
  if (connection) connection.release()
  await databasePool.end()
}
