import { useApiData } from '../../hooks/useApiData.js'
import { getWorkingHours } from '../../api/workingHours.js'
import { formatTime } from '../../utils/format.js'

// A small box listing the clinic's opening hours for each day.
function ClinicHours() {
  const { data, loading, error } = useApiData(getWorkingHours, [])

  if (loading || error) return null

  return (
    <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 text-sm">
      <h2 className="mb-3 font-semibold text-slate-800">Clinic hours</h2>
      <ul className="space-y-1">
        {data.workingHours.map((day) => (
          <li key={day.weekday} className="flex justify-between gap-4">
            <span className="text-slate-600">{day.dayName}</span>
            <span className={`whitespace-nowrap ${day.isOpen ? 'text-slate-800' : 'text-slate-400'}`}>
              {day.isOpen ? `${formatTime(day.start)} – ${formatTime(day.end)}` : 'Closed'}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export default ClinicHours
