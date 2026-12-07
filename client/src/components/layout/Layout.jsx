import { Outlet } from 'react-router'
import Navbar from './Navbar.jsx'

const currentYear = new Date().getFullYear()

// The frame around every page. <Outlet /> is where the current page appears.
function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 py-4 text-center text-sm text-slate-500">
        © {currentYear} Slotlify Clinic
      </footer>
    </div>
  )
}

export default Layout
