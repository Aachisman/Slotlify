import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useApiData } from '../hooks/useApiData.js'
import { useSlots } from '../hooks/useSlots.js'
import { getService } from '../api/services.js'
import { getWorkingHours } from '../api/workingHours.js'
import { createBooking } from '../api/bookings.js'
import { addDays, clinicToday, isoWeekday } from '../utils/dates.js'
import { formatDuration, formatPrice } from '../utils/format.js'
import DateSelector from '../components/booking/DateSelector.jsx'
import SlotPicker from '../components/booking/SlotPicker.jsx'
import BookingSummary from '../components/booking/BookingSummary.jsx'
import Loader from '../components/ui/Loader.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import Alert from '../components/ui/Alert.jsx'

const DAYS_SHOWN = 14

function BookingPage() {
  const { serviceId } = useParams()
  const navigate = useNavigate()
  const today = clinicToday()

  const serviceQuery = useApiData(() => getService(serviceId), [serviceId])
  const hoursQuery = useApiData(getWorkingHours, [])

  // The page owns the user's choices; child components only display them.
  const [pickedDate, setPickedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Weekdays the clinic is open, e.g. [1, 2, 3, 4, 5, 6]
  const openWeekdays = (hoursQuery.data?.workingHours ?? [])
    .filter((day) => day.isOpen)
    .map((day) => day.weekday)

  // Until the user picks a date, use the first open day.
  const firstOpenDate = Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(today, i)).find((date) =>
    openWeekdays.includes(isoWeekday(date)),
  )
  const selectedDate = pickedDate ?? firstOpenDate ?? null

  const { slots, loading: slotsLoading, error: slotsError, refetch: refetchSlots } = useSlots(serviceId, selectedDate)

  function handleDateChange(date) {
    setPickedDate(date)
    setSelectedSlot(null) // a slot from another day no longer applies
    setError('')
  }

  async function handleConfirm() {
    setSubmitting(true)
    setError('')
    try {
      await createBooking({ serviceId, startsAt: selectedSlot.startsAt, notes })
      navigate('/my-bookings', { state: { message: 'Your appointment is booked.' } })
    } catch (err) {
      if (err.status === 409) {
        // Someone else took this time a moment ago: show fresh slots.
        setError('Sorry, that time was just taken. Please choose another slot.')
        setSelectedSlot(null)
        refetchSlots()
      } else {
        setError(err.message)
      }
      setSubmitting(false)
    }
  }

  if (serviceQuery.loading || hoursQuery.loading) return <Loader />
  if (serviceQuery.error) {
    return (
      <div className="space-y-4">
        <ErrorMessage message={serviceQuery.error.status === 404 ? 'This service is not available.' : serviceQuery.error.message} />
        <Link to="/" className="font-medium text-brand-700 hover:underline">← Back to services</Link>
      </div>
    )
  }

  const service = serviceQuery.data.service

  return (
    <div>
      <Link to="/" className="text-sm font-medium text-brand-700 hover:underline">← All services</Link>
      <h1 className="mt-2 text-2xl font-bold">{service.name}</h1>
      <p className="mt-1 text-slate-600">
        {formatDuration(service.durationMinutes)} · {formatPrice(service.price)}
      </p>

      {error && <Alert type="error" className="mt-6">{error}</Alert>}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          <section>
            <h2 className="mb-3 font-semibold">1. Pick a date</h2>
            {openWeekdays.length === 0 ? (
              <p className="text-sm text-slate-600">The clinic has no opening hours set at the moment.</p>
            ) : (
              <DateSelector
                startDate={today}
                days={DAYS_SHOWN}
                selectedDate={selectedDate}
                openWeekdays={openWeekdays}
                onSelect={handleDateChange}
              />
            )}
          </section>

          {selectedDate && (
            <section>
              <h2 className="mb-3 font-semibold">2. Pick a time</h2>
              {slotsLoading && <Loader message="Finding free times..." />}
              {slotsError && <ErrorMessage message={slotsError.message} onRetry={refetchSlots} />}
              {!slotsLoading && !slotsError && (
                <SlotPicker slots={slots} selectedSlot={selectedSlot} onSelect={setSelectedSlot} />
              )}
            </section>
          )}
        </div>

        <div>
          {selectedSlot ? (
            <BookingSummary
              service={service}
              date={selectedDate}
              slot={selectedSlot}
              notes={notes}
              onNotesChange={setNotes}
              onConfirm={handleConfirm}
              submitting={submitting}
            />
          ) : (
            <p>
              Choose a date and time to see your booking summary.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default BookingPage
