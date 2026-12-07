import { CLINIC_TZ } from './format.js'

// Today's date in clinic time, as "YYYY-MM-DD" (en-CA formats dates that way).
export function clinicToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: CLINIC_TZ }).format(new Date())
}

// "2026-12-07" + 3 → "2026-12-10"
export function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

// "2026-12-07" → 1 (Monday) ... 7 (Sunday), same numbering as the backend
export function isoWeekday(isoDate) {
  const day = new Date(`${isoDate}T00:00:00Z`).getUTCDay() // 0 = Sunday
  return day === 0 ? 7 : day
}
