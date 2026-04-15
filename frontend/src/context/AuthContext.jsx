import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  clearSession,
  getStoredToken,
  getStoredUser,
  isAccessTokenExpired,
  setUnauthorizedHandler,
  updateStoredUser,
} from '../api/client'
import * as authApi from '../api/auth'
import { AuthContext } from './auth-context.js'

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => getStoredUser())
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const token = getStoredToken()
    if (!token || isAccessTokenExpired()) {
      clearSession()
      setUser(null)
      return null
    }
    try {
      const me = await authApi.fetchCurrentUser()
      updateStoredUser(me)
      setUser(me)
      return me
    } catch {
      clearSession()
      setUser(null)
      return null
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      await refreshUser()
      if (!cancelled) setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [refreshUser])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null)
      toast.info('Your session has expired. Please sign in again.')
      navigate('/login', { replace: true })
    })
    return () => setUnauthorizedHandler(() => {})
  }, [navigate])

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials)
    setUser(data.user)
    return data
  }, [])

  const register = useCallback(async (payload) => {
    const data = await authApi.register(payload)
    setUser(data.user)
    return data
  }, [])

  const logout = useCallback(() => {
    authApi.logout()
    setUser(null)
    toast.success('Signed out')
    navigate('/login', { replace: true })
  }, [navigate])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user && getStoredToken() && !isAccessTokenExpired()),
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, login, register, logout, refreshUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
