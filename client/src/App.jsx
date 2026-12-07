import { Routes, Route } from 'react-router'
import Layout from './components/layout/Layout.jsx'
import ProtectedRoute from './components/routing/ProtectedRoute.jsx'
import AdminRoute from './components/routing/AdminRoute.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import BookingPage from './pages/BookingPage.jsx'
import MyBookingsPage from './pages/MyBookingsPage.jsx'
import AdminServicesPage from './pages/admin/AdminServicesPage.jsx'
import AdminWorkingHoursPage from './pages/admin/AdminWorkingHoursPage.jsx'
import AdminBookingsPage from './pages/admin/AdminBookingsPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

function App() {
  return (
    <Routes>
      {/* Every page is shown inside Layout (navbar on top, page below) */}
      <Route element={<Layout />}>
        <Route path="/" element={<ServicesPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Logged-in users only */}
        <Route element={<ProtectedRoute />}>
          <Route path="/book/:serviceId" element={<BookingPage />} />
          <Route path="/my-bookings" element={<MyBookingsPage />} />
        </Route>

        {/* Admins only */}
        <Route element={<AdminRoute />}>
          <Route path="/admin/services" element={<AdminServicesPage />} />
          <Route path="/admin/hours" element={<AdminWorkingHoursPage />} />
          <Route path="/admin/bookings" element={<AdminBookingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
