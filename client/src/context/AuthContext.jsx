import { startTransition, useEffect, useState } from 'react'
import { authAPI } from '../services/api'
import { AuthContext } from './authContextStore'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = async () => {
    const response = await authAPI.me()
    const nextUser = response.data.authenticated ? response.data.user : null
    startTransition(() => setUser(nextUser))
    return nextUser
  }

  useEffect(() => {
    refreshUser().catch(() => startTransition(() => setUser(null))).finally(() => startTransition(() => setLoading(false)))
  }, [])

  const login = async (credentials) => {
    const response = await authAPI.login(credentials)
    setUser(response.data.data.user)
    return response.data.data.user
  }

  const register = async (details) => {
    const response = await authAPI.register(details)
    return response.data.data.user
  }

  const logout = async () => {
    try {
      await authAPI.logout()
    } finally {
      setUser(null)
    }
  }

  return <AuthContext.Provider value={{ user, loading, isAuthenticated: Boolean(user), login, register, logout, refreshUser }}>{children}</AuthContext.Provider>
}

