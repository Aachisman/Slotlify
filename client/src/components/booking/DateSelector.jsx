import { addDays, isoWeekday } from '../../utils/dates.js'

const dayName = (date) =>
  new Intl.DateTimeFormat('en-IN', { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
const monthName = (date) =>
  new Intl.DateTimeFormat('en-IN', { month: 'short', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))

// A row of the next `days` dates. Closed days are shown but can't be picked.
// The parent owns the selected date (this component only shows it).
function DateSelector({ startDate, days = 14, selectedDate, openWeekdays, onSelect }) {
  const dates = Array.from({ length: days }, (_, i) => addDays(startDate, i))

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {dates.map((date) => {
        const isOpen = openWeekdays.includes(isoWeekday(date))
        const isSelected = date === selectedDate
        return (
          <button
            key={date}
            type="button"
            disabled={!isOpen}
            onClick={() => onSelect(date)}
            aria-pressed={isSelected}
            aria-label={date}
            className={`flex w-16 shrink-0 flex-col items-center rounded-lg border px-2 py-2 text-sm transition-colors ${
              isSelected
                ? 'border-brand-600 bg-brand-600 text-white'
                : isOpen
                  ? 'border-slate-200 bg-white hover:border-brand-600'
                  : 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
            }`}
          >
            <span className="text-xs">{dayName(date)}</span>
            <span className="text-lg font-semibold">{Number(date.slice(8))}</span>
            <span className="text-xs">{isOpen ? monthName(date) : 'Closed'}</span>
          </button>
        )
      })}
    </div>
  )
}

export default DateSelector
