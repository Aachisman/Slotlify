import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import Loader from '../ui/Loader.jsx'

// Shows the page only to admins. Logged-out users go to /login;
// customers go back to the home page.
function AdminRoute() {
  const { isLoggedIn, isAdmin, checking } = useAuth()
  const location = useLocation()

  if (checking) return <Loader message="Checking your session..." />
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!isAdmin) return <Navigate to="/" replace />

  return <Outlet />
}

export default AdminRoute
