import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { AuthContext } from '../context/AuthContext.js'

// Fake logged-in users for tests.
export const customer = { id: 'u1', fullName: 'Riya Sharma', email: 'riya@test.com', role: 'customer' }
export const admin = { id: 'u2', fullName: 'Clinic Admin', email: 'admin@test.com', role: 'admin' }

// Renders a component with a router and a fake auth state, so tests don't need a real login.
// route: the URL to start at. path: the route pattern (for pages that read useParams).
export function renderWithProviders(ui, { user = null, route = '/', path = '*', extraRoutes = null } = {}) {
  const auth = {
    user,
    checking: false,
    isLoggedIn: Boolean(user),
    isAdmin: user?.role === 'admin',
    login: async () => user,
    register: async () => user,
    logout: () => {},
  }

  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path={path} element={ui} />
          {extraRoutes}
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}
