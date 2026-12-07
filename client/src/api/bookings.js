import { apiRequest } from './client.js'

export const createBooking = (data) => apiRequest('/api/bookings', { method: 'POST', body: data })
export const listMyBookings = () => apiRequest('/api/bookings/me')
export const cancelBooking = (id) => apiRequest(`/api/bookings/${id}/cancel`, { method: 'PATCH' })

// filters: { date?: "2026-12-07", status?: "confirmed" | "cancelled" }
export function listAllBookings(filters = {}) {
  const params = new URLSearchParams()
  if (filters.date) params.set('date', filters.date)
  if (filters.status) params.set('status', filters.status)
  const query = params.toString()
  return apiRequest(`/api/bookings${query ? `?${query}` : ''}`)
}
