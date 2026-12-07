import { useState } from 'react'
import { cancelBooking } from '../../api/bookings.js'
import { formatDate, formatTime } from '../../utils/format.js'
import Modal from '../ui/Modal.jsx'
import Button from '../ui/Button.jsx'
import Alert from '../ui/Alert.jsx'

// Asks "are you sure?" and cancels the booking. Used by patients and admins.
function CancelBookingModal({ booking, onClose, onCancelled }) {
  const [cancelling, setCancelling] = useState(false)
  const [error, setError] = useState('')

  async function handleConfirm() {
    setCancelling(true)
    setError('')
    try {
      await cancelBooking(booking.id)
      onCancelled(booking)
    } catch (err) {
      setError(err.message)
      setCancelling(false)
    }
  }

  return (
    <Modal open={Boolean(booking)} title="Cancel this appointment?" onClose={onClose}>
      {booking && (
        <>
          <p className="text-sm text-slate-600">
            {booking.service.name} on {formatDate(booking.date)} at {formatTime(booking.time)}. The time
            will become available to other patients.
          </p>
          {error && <Alert type="error" className="mt-4">{error}</Alert>}
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={cancelling}>
              Keep it
            </Button>
            <Button variant="danger" onClick={handleConfirm} loading={cancelling}>
              Yes, cancel
            </Button>
          </div>
        </>
      )}
    </Modal>
  )
}

export default CancelBookingModal
