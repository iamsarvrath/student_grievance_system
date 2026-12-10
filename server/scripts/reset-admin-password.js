import { randomBytes } from 'node:crypto'
import bcrypt from 'bcrypt'
import { databasePool } from '../src/config/database.js'
import { env } from '../src/config/env.js'

const emailArgument = process.argv[2]
const email = emailArgument?.trim().toLowerCase()

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Usage: npm run reset-admin-password -- <email>')
  process.exitCode = 1
} else {
  const password = randomBytes(24).toString('base64url')

  try {
    const passwordHash = await bcrypt.hash(password, env.bcryptRounds)
    const [result] = await databasePool.execute(
      'UPDATE users SET password_hash = ? WHERE email = ? AND role = \'ADMIN\'',
      [passwordHash, email],
    )

    if (result.affectedRows !== 1) {
      throw new Error(`Expected one administrator account for ${email}; found ${result.affectedRows}.`)
    }

    console.log(`Administrator password reset for ${email}. Save this one-time password privately: ${password}`)
  } catch (error) {
    console.error('Failed to reset administrator password:', error.message)
    process.exitCode = 1
  } finally {
    await databasePool.end()
  }
}
