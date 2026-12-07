import { useEffect, useState } from 'react'

// The current time, refreshed every `intervalMs` (default 30 seconds).
// Lets a page that stays open update by itself, e.g. "Upcoming" → "In progress".
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(timer) // stop the timer when the page closes
  }, [intervalMs])

  return now
}