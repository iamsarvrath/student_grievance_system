import { checkDatabaseConnection } from '../config/database.js'

export async function getDatabaseHealth() {
  try {
    await checkDatabaseConnection()
    return { connected: true }
  } catch (error) {
    console.error(`Database health check failed: ${error.code || error.message}`)
    return { connected: false }
  }
}
