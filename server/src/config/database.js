import mysql from 'mysql2/promise'
import { env } from './env.js'

export const databasePool = mysql.createPool({
  host: env.database.host,
  port: env.database.port,
  user: env.database.user,
  password: env.database.password,
  database: env.database.name,
  ssl: env.database.ssl ? {} : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 50,
})

export async function checkDatabaseConnection() {
  const connection = await databasePool.getConnection()
  try {
    await connection.query('SELECT 1 AS connected')
  } finally {
    connection.release()
  }
}
