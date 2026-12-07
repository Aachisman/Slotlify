import { describe, it, expect } from 'vitest'
import { parseFieldErrors } from './fieldErrors.js'
import { formatDuration, formatPrice, formatTime } from './format.js'
import { addDays, isoWeekday } from './dates.js'

describe('parseFieldErrors', () => {
  it('splits the API message into one message per field', () => {
    const message = 'email: must be a valid email; password: must be at least 8 characters'
    expect(parseFieldErrors(message)).toEqual({
      email: 'must be a valid email',
      password: 'must be at least 8 characters',
    })
  })

  it('returns nothing for a message that is not about fields', () => {
    expect(parseFieldErrors('This email is already registered')).toEqual({})
  })
})

describe('formatting', () => {
  it('formats prices in rupees', () => {
    expect(formatPrice(500)).toBe('₹500')
    expect(formatPrice(2500)).toBe('₹2,500')
  })

  it('formats durations', () => {
    expect(formatDuration(15)).toBe('15 min')
    expect(formatDuration(60)).toBe('1 hr')
    expect(formatDuration(90)).toBe('1 hr 30 min')
  })

  it('formats times on a 12-hour clock', () => {
    expect(formatTime('09:05')).toBe('9:05 AM')
    expect(formatTime('12:00')).toBe('12:00 PM')
    expect(formatTime('00:30')).toBe('12:30 AM')
    expect(formatTime('17:45')).toBe('5:45 PM')
  })
})

describe('dates', () => {
  it('adds days, including across months and years', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
  })

  it('numbers weekdays like the backend (Monday 1 ... Sunday 7)', () => {
    expect(isoWeekday('2026-12-07')).toBe(1) // Monday
    expect(isoWeekday('2026-12-13')).toBe(7) // Sunday
  })
})
