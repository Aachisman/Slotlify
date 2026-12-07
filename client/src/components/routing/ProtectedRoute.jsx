import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import Loader from '../ui/Loader.jsx'

// Shows the page only to logged-in users. Others go to /login,
// and come back to this page after logging in.
function ProtectedRoute() {
  const { isLoggedIn, checking } = useAuth()
  const location = useLocation()

  if (checking) return <Loader message="Checking your session..." />

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  return <Outlet />
}

export default ProtectedRoute
