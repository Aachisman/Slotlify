import { formatDate, formatDuration, formatPrice, formatTime } from '../../utils/format.js'
import Button from '../ui/Button.jsx'

function BookingSummary({ service, date, slot, notes, onNotesChange, onConfirm, submitting }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-800">Your appointment</h2>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-slate-500">Service</dt><dd className="font-medium">{service.name}</dd></div>
        <div className="flex justify-between"><dt className="text-slate-500">Date</dt><dd className="font-medium">{formatDate(date)}</dd></div>
        <div className="flex justify-between"><dt className="text-slate-500">Time</dt><dd className="font-medium">{formatTime(slot.time)}</dd></div>
        <div className="flex justify-between"><dt className="text-slate-500">Duration</dt><dd className="font-medium">{formatDuration(service.durationMinutes)}</dd></div>
        <div className="flex justify-between"><dt className="text-slate-500">Fee</dt><dd className="font-medium">{formatPrice(service.price)}</dd></div>
      </dl>

      <label htmlFor="booking-notes" className="mt-4 block text-sm font-medium text-slate-700">
        Notes for the doctor <span className="font-normal text-slate-400">(optional)</span>
      </label>
      <textarea
        id="booking-notes"
        rows={3}
        maxLength={500}
        value={notes}
        onChange={(e) => onNotesChange(e.target.value)}
        placeholder="e.g. Fever since 2 days"
        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-600"
      />

      <Button onClick={onConfirm} loading={submitting} className="mt-4 w-full">
        Confirm booking
      </Button>
    </div>
  )
}

export default BookingSummary
