import { apiRequest } from './client.js'

export const registerUser = (data) => apiRequest('/api/auth/register', { method: 'POST', body: data })
export const loginUser = (email, password) =>
  apiRequest('/api/auth/login', { method: 'POST', body: { email, password } })
export const getMe = () => apiRequest('/api/auth/me')
