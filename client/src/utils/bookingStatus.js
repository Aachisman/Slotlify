export function displayStatus(booking, now) {
  if (booking.status === 'cancelled') return 'cancelled'
  if (now < new Date(booking.startsAt)) return 'upcoming'
  if (now < new Date(booking.endsAt)) return 'in-progress'
  return 'completed'
}

// Upcoming and in-progress bookings are still "active" (not finished yet).
export const isActive = (booking, now) => {
  const status = displayStatus(booking, now)
  return status === 'upcoming' || status === 'in-progress'
}
