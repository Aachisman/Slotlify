export function findFreeStarts({ open, close, durationMinutes, stepMinutes, bookings, now }) {
  if (open === null || close === null) return [];

  const freeStarts = [];

  for (let start = open; start + durationMinutes <= close; start += stepMinutes) {
    const end = start + durationMinutes;

    if (start <= now) continue;

    const clashes = bookings.some((booking) => start < booking.end && end > booking.start);

    if (!clashes) freeStarts.push(start);
  }

  return freeStarts;
}