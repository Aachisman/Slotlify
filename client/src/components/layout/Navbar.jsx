import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'

// NavLink passes { isActive } so the current page's link can be highlighted.
const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
  }`

function Navbar() {
  const { user, isLoggedIn, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="text-xl font-bold text-brand-700">
          Slotlify
        </Link>

        <div className="flex flex-wrap items-center gap-1">
          <NavLink to="/" end className={linkClass}>
            Services
          </NavLink>

          {isLoggedIn && (
            <NavLink to="/my-bookings" className={linkClass}>
              My bookings
            </NavLink>
          )}

          {isAdmin && (
            <>
              <NavLink to="/admin/bookings" className={linkClass}>
                All bookings
              </NavLink>
              <NavLink to="/admin/services" className={linkClass}>
                Manage services
              </NavLink>
              <NavLink to="/admin/hours" className={linkClass}>
                Hours
              </NavLink>
            </>
          )}

          {isLoggedIn ? (
            <div className="ml-2 flex items-center gap-2 border-l border-slate-200 pl-3">
              <span className="text-sm text-slate-600">
                Hi, {user.fullName.split(' ')[0]}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Log out
              </button>
            </div>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <NavLink to="/register" className={linkClass}>
                Register
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
