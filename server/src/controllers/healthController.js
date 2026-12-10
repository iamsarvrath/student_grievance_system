import { getDatabaseHealth } from '../services/healthService.js'

export async function getHealth(request, response) {
  const database = await getDatabaseHealth()
  const statusCode = database.connected ? 200 : 503

  response.status(statusCode).json({
    success: database.connected,
    message: database.connected
      ? 'Student Grievance API is running'
      : 'Student Grievance API is running, but the database is unavailable',
    database: database.connected ? 'connected' : 'disconnected',
  })
}

export async function getDatabaseHealthStatus(request, response) {
  const database = await getDatabaseHealth()
  const statusCode = database.connected ? 200 : 503

  response.status(statusCode).json({
    success: database.connected,
    database: database.connected ? 'connected' : 'disconnected',
  })
}
