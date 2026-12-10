import test from 'node:test'
import assert from 'node:assert/strict'
import { assertProductionEnvironment } from '../src/config/env.js'

const variables = {
  CLIENT_URL: 'https://grievance-demo-web.onrender.com',
  JWT_SECRET: 'a-valid-production-secret-with-at-least-32-chars',
  COOKIE_SECURE: 'true',
  TRUST_PROXY_HOPS: '1',
  DB_HOST: 'gateway.example.tidbcloud.com',
  DB_PORT: '4000',
  DB_USER: 'demo-user',
  DB_PASSWORD: 'demo-password',
  DB_NAME: 'student_grievance_db',
  DB_SSL: 'true',
}

const configuration = {
  nodeEnv: 'production',
  clientUrl: variables.CLIENT_URL,
  jwtSecret: variables.JWT_SECRET,
  cookieSecure: true,
  cookieSameSite: 'lax',
  trustProxyHops: 1,
  database: {
    host: variables.DB_HOST,
    port: Number(variables.DB_PORT),
    user: variables.DB_USER,
    password: variables.DB_PASSWORD,
    name: variables.DB_NAME,
    ssl: true,
  },
}

test('accepts a complete secure production configuration', () => {
  assert.equal(assertProductionEnvironment(configuration, variables).clientUrl, variables.CLIENT_URL)
})

test('rejects missing production environment values', () => {
  assert.throws(
    () => assertProductionEnvironment(configuration, { ...variables, DB_PASSWORD: '' }),
    /DB_PASSWORD/,
  )
})

test('rejects an insecure origin, weak JWT secret, and disabled database TLS', () => {
  assert.throws(
    () => assertProductionEnvironment({ ...configuration, clientUrl: 'http://example.com' }, variables),
    /HTTPS origin/,
  )
  assert.throws(
    () => assertProductionEnvironment({ ...configuration, jwtSecret: 'short' }, variables),
    /at least 32 characters/,
  )
  assert.throws(
    () => assertProductionEnvironment({
      ...configuration,
      database: { ...configuration.database, ssl: false },
    }, variables),
    /DB_SSL/,
  )
})

test('rejects an invalid database port instead of silently using the local default', () => {
  assert.throws(
    () => assertProductionEnvironment(configuration, { ...variables, DB_PORT: 'not-a-port' }),
    /DB_PORT/,
  )
})
