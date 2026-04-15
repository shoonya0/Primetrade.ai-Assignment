/** @param {string} password */
export function getPasswordErrors(password) {
  const errors = []
  if (!password || password.length < 8) {
    errors.push('At least 8 characters')
  }
  if (password && !/[A-Z]/.test(password)) {
    errors.push('One uppercase letter')
  }
  if (password && !/[a-z]/.test(password)) {
    errors.push('One lowercase letter')
  }
  if (password && !/\d/.test(password)) {
    errors.push('One digit')
  }
  return errors
}

/** @param {string} email */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}
