import { createServer } from 'node:http'
import app from './app.js'
import { env } from './config/env.js'
import { databasePool } from './config/database.js'

const server = createServer(app)
let shuttingDown = false

server.listen(env.port, () => {
  console.log(`Student Grievance API listening on port ${env.port}`)
})

server.on('error', (error) => {
  console.error('Failed to start Student Grievance API:', error)
  process.exitCode = 1
})

function shutdown(signal) {
  if (shuttingDown) return
  shuttingDown = true
  console.log(`${signal} received; shutting down Student Grievance API`)

  server.close(async (error) => {
    if (error) {
      console.error('Failed to close the HTTP server cleanly:', error)
      process.exitCode = 1
    }

    try {
      await databasePool.end()
    } catch (databaseError) {
      console.error('Failed to close database connections cleanly:', databaseError)
      process.exitCode = 1
    }
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
