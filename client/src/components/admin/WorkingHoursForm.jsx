import { useState } from 'react'
import { updateWorkingHours } from '../../api/workingHours.js'
import Button from '../ui/Button.jsx'
import Alert from '../ui/Alert.jsx'

// workingHours: the 7 days from the API. The form keeps its own editable copy.
function WorkingHoursForm({ workingHours }) {
  const [days, setDays] = useState(() =>
    workingHours.map((day) => ({
      ...day,
      start: day.start ?? '09:00', // closed days get sensible defaults
      end: day.end ?? '18:00',
    })),
  )
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Updates one field of one day, without changing the others.
  function updateDay(weekday, changes) {
    setDays((current) => current.map((day) => (day.weekday === weekday ? { ...day, ...changes } : day)))
    setMessage('')
  }

  async function handleSave(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    const invalid = days.find((day) => day.isOpen && day.end <= day.start)
    if (invalid) {
      setError(`${invalid.dayName}: closing time must be later than opening time.`)
      return
    }

    setSaving(true)
    try {
      const openDays = days
        .filter((day) => day.isOpen)
        .map(({ weekday, start, end }) => ({ weekday, start, end }))
      await updateWorkingHours(openDays)
      setMessage('Working hours saved. New slots use these hours straight away.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="rounded-lg border border-slate-200 bg-white p-6">
      {message && <Alert type="success" className="mb-4">{message}</Alert>}
      {error && <Alert type="error" className="mb-4">{error}</Alert>}

      <div className="divide-y divide-slate-100">
        {days.map((day) => (
          <div key={day.weekday} className="flex flex-wrap items-center gap-4 py-3">
            <label className="flex w-36 items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={day.isOpen}
                onChange={(e) => updateDay(day.weekday, { isOpen: e.target.checked })}
                className="h-4 w-4 accent-brand-600"
              />
              {day.dayName}
            </label>

            {day.isOpen ? (
              <div className="flex items-center gap-2 text-sm">
                <input
                  type="time"
                  value={day.start}
                  onChange={(e) => updateDay(day.weekday, { start: e.target.value })}
                  aria-label={`${day.dayName} opening time`}
                  className="rounded-md border border-slate-300 px-2 py-1"
                />
                <span className="text-slate-500">to</span>
                <input
                  type="time"
                  value={day.end}
                  onChange={(e) => updateDay(day.weekday, { end: e.target.value })}
                  aria-label={`${day.dayName} closing time`}
                  className="rounded-md border border-slate-300 px-2 py-1"
                />
              </div>
            ) : (
              <span className="text-sm text-slate-400">Closed</span>
            )}
          </div>
        ))}
      </div>

      <Button type="submit" loading={saving} className="mt-6">
        Save hours
      </Button>
    </form>
  )
}

export default WorkingHoursForm
