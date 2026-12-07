import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useMyBookings } from '../hooks/useMyBookings.js'
import { useNow } from '../hooks/useNow.js'
import { isActive } from '../utils/bookingStatus.js'
import BookingList from '../components/bookings/BookingList.jsx'
import CancelBookingModal from '../components/bookings/CancelBookingModal.jsx'
import Loader from '../components/ui/Loader.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Alert from '../components/ui/Alert.jsx'

function MyBookingsPage() {
  const location = useLocation()
  const { bookings, loading, error, refetch } = useMyBookings()
  const [bookingToCancel, setBookingToCancel] = useState(null)
  // A message passed from the booking page ("Your appointment is booked.")
  const [message, setMessage] = useState(location.state?.message ?? '')
  // The current time, refreshed every 30 seconds, so the page updates by itself.
  const now = useNow()

  // Calculated from the list, not stored separately. useMemo avoids
  // re-sorting on every render when the list hasn't changed.
  const { upcoming, past } = useMemo(() => {
    // Upcoming = not finished yet (includes an appointment that is in progress right now).
    const upcomingList = bookings
      .filter((b) => isActive(b, now))
      .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
    const pastList = bookings.filter((b) => !isActive(b, now))
    return { upcoming: upcomingList, past: pastList }
  }, [bookings, now])

  function handleCancelled() {
    setBookingToCancel(null)
    setMessage('Your appointment was cancelled.')
    refetch()
  }

  if (loading && bookings.length === 0) return <Loader message="Loading your bookings..." />
  if (error) return <ErrorMessage message={error.message} onRetry={refetch} />

  return (
    <div>
      <h1 className="text-2xl font-bold">My bookings</h1>
      {message && <Alert type="success" className="mt-4">{message}</Alert>}

      {bookings.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No bookings yet" message="Book your first appointment in a few clicks.">
            <Link to="/" className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
              Browse services
            </Link>
          </EmptyState>
        </div>
      ) : (
        <>
          <section className="mt-6">
            <h2 className="mb-3 font-semibold text-slate-700">Upcoming ({upcoming.length})</h2>
            {upcoming.length > 0 ? (
              <BookingList bookings={upcoming} now={now} onCancel={setBookingToCancel} />
            ) : (
              <p className="text-sm text-slate-500">No upcoming appointments.</p>
            )}
          </section>

          {past.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 font-semibold text-slate-700">Completed and cancelled ({past.length})</h2>
              <BookingList bookings={past} now={now} />
            </section>
          )}
        </>
      )}

      <CancelBookingModal
        booking={bookingToCancel}
        onClose={() => setBookingToCancel(null)}
        onCancelled={handleCancelled}
      />
    </div>
  )
}

export default MyBookingsPage