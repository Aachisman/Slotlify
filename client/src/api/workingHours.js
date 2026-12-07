import { apiRequest } from './client.js'

export const getWorkingHours = () => apiRequest('/api/working-hours')
export const updateWorkingHours = (days) =>
  apiRequest('/api/working-hours', { method: 'PUT', body: { days } })
