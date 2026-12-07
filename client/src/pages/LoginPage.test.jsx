import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { AuthProvider } from '../context/AuthProvider.jsx'
import { ApiError } from '../api/client.js'
import { loginUser } from '../api/auth.js'
import LoginPage from './LoginPage.jsx'

// Replace the real API calls with fakes we control.
vi.mock('../api/auth.js', () => ({
  loginUser: vi.fn(),
  registerUser: vi.fn(),
  getMe: vi.fn(),
}))

function renderLogin() {
  render(
    <MemoryRouter initialEntries={[{ pathname: '/login', state: { from: '/my-bookings' } }]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/my-bookings" element={<p>My bookings page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

async function fillAndSubmit(email, password) {
  await userEvent.type(screen.getByLabelText('Email'), email)
  await userEvent.type(screen.getByLabelText('Password'), password)
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
}

describe('LoginPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('shows the server error when the login fails', async () => {
    loginUser.mockRejectedValue(new ApiError(401, 'Invalid email or password'))
    renderLogin()

    await fillAndSubmit('riya@test.com', 'wrong-password')

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
    expect(loginUser).toHaveBeenCalledWith('riya@test.com', 'wrong-password')
  })

  it('logs in and returns to the page the user wanted', async () => {
    loginUser.mockResolvedValue({
      token: 'fake-token',
      user: { id: 'u1', fullName: 'Riya Sharma', role: 'customer' },
    })
    renderLogin()

    await fillAndSubmit('riya@test.com', 'secret123')

    expect(await screen.findByText('My bookings page')).toBeInTheDocument()
    expect(localStorage.getItem('slotlify_token')).toBe('fake-token')
  })
})
