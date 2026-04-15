import axios from 'axios'

/**
 * @param {unknown} error
 * @returns {string}
 */
export function getErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data
    if (data?.detail) {
      if (typeof data.detail === 'string') return data.detail
      if (Array.isArray(data.detail)) {
        return data.detail
          .map((d) => (typeof d === 'string' ? d : d?.msg || JSON.stringify(d)))
          .join(', ')
      }
    }
    if (data?.error?.message) return data.error.message
    if (data?.error?.details && Array.isArray(data.error.details)) {
      return data.error.details.map((d) => d.message || d.field).filter(Boolean).join(', ')
    }
    if (error.response?.status === 404) return 'Resource not found'
    if (error.response?.status === 409) return data?.detail || 'Conflict'
    if (!error.response) return 'Network error — is the API running?'
  }
  if (error instanceof Error) return error.message
  return 'Something went wrong'
}
