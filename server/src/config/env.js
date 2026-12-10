import 'dotenv/config'

const cookieSameSite = (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase()

export const env = {
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL?.trim() || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  cookieName: process.env.COOKIE_NAME || 'sgs_token',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  cookieSameSite,
  trustProxyHops: Number(process.env.TRUST_PROXY_HOPS) || 0,
  jwtCookieMaxAge: Number(process.env.JWT_COOKIE_MAX_AGE_MS) || 86400000,
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 12,
  database: {
    host: process.env.DB_HOST?.trim() || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER?.trim() || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME?.trim() || 'student_grievance_db',
    ssl: process.env.DB_SSL === 'true',
  },
}

export function assertProductionEnvironment(configuration = env, variables = process.env) {
  const requiredVariables = [
    'CLIENT_URL',
    'JWT_SECRET',
    'COOKIE_SECURE',
    'TRUST_PROXY_HOPS',
    'DB_HOST',
    'DB_PORT',
    'DB_USER',
    'DB_PASSWORD',
    'DB_NAME',
    'DB_SSL',
  ]
  const missingVariables = requiredVariables.filter((key) => !variables[key]?.trim())
  if (missingVariables.length) {
    throw new Error(`Missing required production environment variables: ${missingVariables.join(', ')}`)
  }

  if (configuration.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production.')
  }

  let clientOrigin
  try {
    const clientUrl = new URL(configuration.clientUrl)
    if (clientUrl.protocol !== 'https:' || clientUrl.origin !== configuration.clientUrl) {
      throw new Error()
    }
    clientOrigin = clientUrl.origin
  } catch {
    throw new Error('CLIENT_URL must be an HTTPS origin without a path or trailing slash in production.')
  }

  if (!configuration.cookieSecure) {
    throw new Error('COOKIE_SECURE must be true in production.')
  }
  if (!['lax', 'strict', 'none'].includes(configuration.cookieSameSite)) {
    throw new Error('COOKIE_SAME_SITE must be lax, strict, or none.')
  }
  if (!Number.isSafeInteger(configuration.trustProxyHops) || configuration.trustProxyHops < 1) {
    throw new Error('TRUST_PROXY_HOPS must be a positive integer in production.')
  }
  const databasePort = Number(variables.DB_PORT)
  if (!Number.isSafeInteger(databasePort) || databasePort < 1 || databasePort > 65535 || databasePort !== configuration.database.port) {
    throw new Error('DB_PORT must be a valid TCP port in production.')
  }
  if (!configuration.database.ssl) {
    throw new Error('DB_SSL must be true in production.')
  }

  return { ...configuration, clientUrl: clientOrigin }
}

if (env.nodeEnv === 'production') {
  assertProductionEnvironment()
}
