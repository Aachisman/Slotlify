const CLINIC_TZ = 'Asia/Kolkata'

const priceFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
})

// 500 → "₹500", 1499.5 → "₹1,499.5"
export const formatPrice = (amount) => priceFormat.format(amount)

// 90 → "1 hr 30 min"
export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (!hours) return `${rest} min`
  return rest ? `${hours} hr ${rest} min` : `${hours} hr`
}

// "2026-12-07" → "Mon, 7 Dec 2026"
export function formatDate(isoDate, options = {}) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
    ...options,
  }).format(new Date(`${isoDate}T00:00:00Z`))
}

// "09:30" → "9:30 AM"
export function formatTime(time) {
  const [h, m] = time.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${suffix}`
}

export { CLINIC_TZ }
