import { apiRequest } from './client.js'

export const getSlots = (serviceId, date) =>
  apiRequest(`/api/services/${serviceId}/slots?${new URLSearchParams({ date })}`)
