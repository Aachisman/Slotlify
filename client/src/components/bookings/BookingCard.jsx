import { formatDate, formatDuration, formatPrice, formatTime } from '../../utils/format.js'
import { displayStatus } from '../../utils/bookingStatus.js'
import StatusBadge from './StatusBadge.jsx'
import Button from '../ui/Button.jsx'

// One booking. Patient details are shown when the booking includes them (admin view).
function BookingCard({ booking, now, onCancel }) {
  const status = displayStatus(booking, now)

  return (
    <article className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-slate-800">{booking.service.name}</h3>
          <StatusBadge status={status} />
        </div>
        <p className="mt-1 text-sm text-slate-600">
          {formatDate(booking.date)} at {formatTime(booking.time)} · {formatDuration(booking.service.durationMinutes)} ·{' '}
          {formatPrice(booking.service.price)}
        </p>
        {booking.patient && (
          <p className="mt-1 text-sm text-slate-600">
            Patient: <span className="font-medium text-slate-800">{booking.patient.fullName}</span> ·{' '}
            {booking.patient.phoneNumber} · {booking.patient.email}
          </p>
        )}
        {booking.notes && <p className="mt-1 text-sm italic text-slate-500">“{booking.notes}”</p>}
      </div>

      {status === 'upcoming' && onCancel && (
        <Button variant="secondary" onClick={() => onCancel(booking)} className="shrink-0">
          Cancel
        </Button>
      )}
    </article>
  )
}

export default BookingCard
