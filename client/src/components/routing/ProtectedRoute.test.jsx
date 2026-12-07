import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { AuthContext } from '../../context/AuthContext.js'
import ProtectedRoute from './ProtectedRoute.jsx'
import AdminRoute from './AdminRoute.jsx'
import { customer } from '../../test/renderWithProviders.jsx'

function renderAt(path, user) {
  const auth = { user, checking: false, isLoggedIn: Boolean(user), isAdmin: user?.role === 'admin' }
  render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<p>Home page</p>} />
          <Route path="/login" element={<p>Login page</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/my-bookings" element={<p>My bookings page</p>} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="/admin/services" element={<p>Admin page</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('ProtectedRoute and AdminRoute', () => {
  it('sends logged-out visitors to the login page', () => {
    renderAt('/my-bookings', null)
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('shows the page to logged-in users', () => {
    renderAt('/my-bookings', customer)
    expect(screen.getByText('My bookings page')).toBeInTheDocument()
  })

  it('sends customers away from admin pages', () => {
    renderAt('/admin/services', customer)
    expect(screen.getByText('Home page')).toBeInTheDocument()
  })
})
