import { useState } from 'react'
import { useApiData } from '../../hooks/useApiData.js'
import { listAllBookings } from '../../api/bookings.js'
import { clinicToday } from '../../utils/dates.js'
import { formatDate } from '../../utils/format.js'
import { useNow } from '../../hooks/useNow.js'
import BookingList from '../../components/bookings/BookingList.jsx'
import CancelBookingModal from '../../components/bookings/CancelBookingModal.jsx'
import Loader from '../../components/ui/Loader.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'

function AdminBookingsPage() {
  const [date, setDate] = useState(clinicToday) // '' means all dates
  const [status, setStatus] = useState('confirmed') // '' means any status
  const [bookingToCancel, setBookingToCancel] = useState(null)
  const [message, setMessage] = useState('')
  const now = useNow()
  const { data, loading, error, refetch } = useApiData(() => listAllBookings({ date, status }), [date, status])
  const bookings = data?.bookings ?? []

  function handleCancelled(booking) {
    setBookingToCancel(null)
    setMessage(`Cancelled ${booking.patient.fullName}'s appointment.`)
    refetch()
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">All bookings</h1>

      <div className="mt-6 flex flex-wrap items-end gap-4 rounded-lg border border-slate-200 bg-white p-4">
        <div>
          <label htmlFor="filter-date" className="mb-1 block text-sm font-medium text-slate-700">Date</label>
          <input
            id="filter-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="filter-status" className="mb-1 block text-sm font-medium text-slate-700">Status</label>
          <select
            id="filter-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Any</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <Button variant="secondary" onClick={() => setDate(clinicToday())}>Today</Button>
        <Button variant="secondary" onClick={() => setDate('')}>All dates</Button>
      </div>

      {message && <Alert type="success" className="mt-4">{message}</Alert>}

      <div className="mt-6">
        <p className="mb-3 text-sm text-slate-600">
          {date ? formatDate(date) : 'All dates'}
          {!loading && ` · ${bookings.length} booking${bookings.length === 1 ? '' : 's'}`}
        </p>

        {loading && bookings.length === 0 && <Loader message="Loading bookings..." />}
        {error && <ErrorMessage message={error.message} onRetry={refetch} />}
        {!loading && !error && bookings.length === 0 && (
          <EmptyState title="No bookings found" message="Try another date or status." />
        )}
        {bookings.length > 0 && <BookingList bookings={bookings} now={now} onCancel={setBookingToCancel} />}
      </div>

      <CancelBookingModal
        booking={bookingToCancel}
        onClose={() => setBookingToCancel(null)}
        onCancelled={handleCancelled}
      />
    </div>
  )
}

export default AdminBookingsPage
