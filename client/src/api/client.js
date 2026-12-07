// The one place where the frontend talks to the backend.

// Empty in development (the Vite proxy forwards /api to the server).
// In production, set VITE_API_URL to the backend's address.
const API_URL = import.meta.env.VITE_API_URL ?? ''

const TOKEN_KEY = 'slotlify_token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

// An error that also carries the HTTP status (e.g. 409), so pages can react to it.
export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// Sends a request and returns the JSON response.
// Throws ApiError if the server answers with an error status.
export async function apiRequest(path, { method = 'GET', body } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const token = tokenStorage.get()
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    // fetch only throws when the server can't be reached at all.
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.')
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    // A 401 while we had a token means the session expired: log out everywhere.
    if (response.status === 401 && token) {
      tokenStorage.clear()
      window.dispatchEvent(new Event('auth:expired'))
    }
    throw new ApiError(response.status, data.error ?? 'Something went wrong. Please try again.')
  }

  return data
}
