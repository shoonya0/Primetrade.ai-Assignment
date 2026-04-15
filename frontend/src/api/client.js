import axios from 'axios'

const STORAGE_TOKEN = 'access_token'
const STORAGE_USER = 'auth_user'
const STORAGE_EXPIRES = 'token_expires_at'

export function getStoredToken() {
  return localStorage.getItem(STORAGE_TOKEN)
}

export function getStoredUser() {
  const raw = localStorage.getItem(STORAGE_USER)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function getTokenExpiresAt() {
  const v = localStorage.getItem(STORAGE_EXPIRES)
  return v ? parseInt(v, 10) : null
}

export function isAccessTokenExpired() {
  const exp = getTokenExpiresAt()
  if (exp == null) return true
  return Date.now() >= exp
}

export function persistSession({ access_token, user, expires_in }) {
  localStorage.setItem(STORAGE_TOKEN, access_token)
  localStorage.setItem(STORAGE_USER, JSON.stringify(user))
  const expiresAt = Date.now() + expires_in * 1000
  localStorage.setItem(STORAGE_EXPIRES, String(expiresAt))
}

export function clearSession() {
  localStorage.removeItem(STORAGE_TOKEN)
  localStorage.removeItem(STORAGE_USER)
  localStorage.removeItem(STORAGE_EXPIRES)
}

/** @param {object} user */
export function updateStoredUser(user) {
  localStorage.setItem(STORAGE_USER, JSON.stringify(user))
}

const rawBase =
  typeof import.meta.env.VITE_API_URL === 'string' && import.meta.env.VITE_API_URL.length > 0
    ? import.meta.env.VITE_API_URL.replace(/\/$/, '')
    : 'http://localhost:8000'

const baseURL = `${rawBase}/api/v1`

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

let unauthorizedHandler = () => {}

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = typeof fn === 'function' ? fn : () => {}
}

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken()
    const path = config.url || ''
    const isPublicAuth =
      path.includes('/auth/login') || path.includes('/auth/register')
    if (token && !isPublicAuth) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const hadAuthHeader = Boolean(error.config?.headers?.Authorization)

    if (status === 401 && hadAuthHeader) {
      clearSession()
      unauthorizedHandler()
    }

    return Promise.reject(error)
  }
)
