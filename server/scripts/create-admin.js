import { randomBytes } from 'node:crypto'
import bcrypt from 'bcrypt'
import { databasePool } from '../src/config/database.js'
import { env } from '../src/config/env.js'

const [emailArgument, displayNameArgument] = process.argv.slice(2)
const email = emailArgument?.trim().toLowerCase()
const displayName = displayNameArgument?.trim()

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !displayName) {
  console.error('Usage: npm run create-admin -- <email> "<display name>"')
  process.exitCode = 1
} else {
  const [firstName, ...lastNameParts] = displayName.split(/\s+/)
  const lastName = lastNameParts.join(' ') || 'Admin'
  const password = randomBytes(24).toString('base64url')

  try {
    const passwordHash = await bcrypt.hash(password, env.bcryptRounds)
    await databasePool.execute(
      `INSERT INTO users (first_name, last_name, email, password_hash, role)
       VALUES (?, ?, ?, ?, 'ADMIN')`,
      [firstName, lastName, email, passwordHash],
    )
    console.log(`Administrator created for ${email}. Save this one-time password now: ${password}`)
  } catch (error) {
    console.error('Failed to create administrator:', error.message)
    process.exitCode = 1
  } finally {
    await databasePool.end()
  }
}
