import { formatTime } from '../../utils/format.js'

// Shows the free start times as buttons. It has no state of its own:
// the parent page decides which slot is selected (lifting state up).
function SlotPicker({ slots, selectedSlot, onSelect }) {
  if (slots.length === 0) {
    return <p className="rounded-md bg-slate-100 p-4 text-sm text-slate-600">No free times on this day. Please pick another date.</p>
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
      {slots.map((slot) => {
        const isSelected = slot.startsAt === selectedSlot?.startsAt
        return (
          <button
            key={slot.startsAt}
            type="button"
            onClick={() => onSelect(slot)}
            aria-pressed={isSelected}
            className={`rounded-md border px-2 py-2 text-sm font-medium transition-colors ${
              isSelected
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-brand-600'
            }`}
          >
            {formatTime(slot.time)}
          </button>
        )
      })}
    </div>
  )
}

export default SlotPicker
