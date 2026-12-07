import { apiRequest } from './client.js'

export function listServices(search = '') {
  const query = search ? `?${new URLSearchParams({ search })}` : ''
  return apiRequest(`/api/services${query}`)
}
export const listAllServices = () => apiRequest('/api/services/all')
export const getService = (id) => apiRequest(`/api/services/${id}`)
export const createService = (data) => apiRequest('/api/services', { method: 'POST', body: data })
export const updateService = (id, data) =>
  apiRequest(`/api/services/${id}`, { method: 'PATCH', body: data })
