import { api, persistSession, clearSession } from './client'

/**
 * @param {{ email: string; password: string }} payload
 */
export async function register(payload) {
  const { data } = await api.post('/auth/register', payload)
  persistSession({
    access_token: data.access_token,
    user: data.user,
    expires_in: data.expires_in,
  })
  return data
}

/**
 * @param {{ email: string; password: string }} payload
 */
export async function login(payload) {
  const { data } = await api.post('/auth/login', payload)
  persistSession({
    access_token: data.access_token,
    user: data.user,
    expires_in: data.expires_in,
  })
  return data
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me')
  return data
}

export function logout() {
  clearSession()
}
