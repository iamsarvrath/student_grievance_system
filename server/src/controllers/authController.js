import { authenticateUser, createAuthToken, getCookieOptions, getCurrentUser, registerStudent } from '../services/authService.js'
import { env } from '../config/env.js'
import { sanitizeUser } from '../utils/sanitizeUser.js'

export async function register(request, response) {
  const user = await registerStudent(request.body)
  response.status(201).json({ success: true, message: 'Registration successful.', data: { user } })
}

export async function login(request, response) {
  const user = await authenticateUser(request.body.email, request.body.password)
  const token = createAuthToken(user)
  response.cookie(env.cookieName, token, getCookieOptions())
  response.json({ success: true, message: 'Login successful.', data: { user: sanitizeUser(user) } })
}

export function logout(request, response) {
  response.clearCookie(env.cookieName, getCookieOptions())
  response.json({ success: true, message: 'Logout successful.' })
}

export async function me(request, response) {
  if (!request.user) {
    return response.json({ success: true, authenticated: false, user: null })
  }

  const user = await getCurrentUser(request.user.id)
  response.json({ success: true, authenticated: Boolean(user), user: sanitizeUser(user) })
}

export function authTest(request, response) {
  response.json({ success: true, message: 'Authenticated test route reached.', data: { user: sanitizeUser(request.user) } })
}
