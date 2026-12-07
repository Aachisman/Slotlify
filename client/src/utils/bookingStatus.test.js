import { describe, it, expect } from 'vitest'
import { displayStatus, isActive } from './bookingStatus.js'

// A 20-minute appointment from 10:00 to 10:20 (clinic time).
const booking = {
  status: 'confirmed',
  startsAt: '2026-12-07T04:30:00.000Z', // 10:00 IST
  endsAt: '2026-12-07T04:50:00.000Z', // 10:20 IST
}
const at = (istTime) => new Date(`2026-12-07T${istTime}:00+05:30`)

describe('displayStatus', () => {
  it('is upcoming before it starts', () => {
    expect(displayStatus(booking, at('09:59'))).toBe('upcoming')
  })

  it('is in progress from the start time until the end time', () => {
    expect(displayStatus(booking, at('10:00'))).toBe('in-progress')
    expect(displayStatus(booking, at('10:19'))).toBe('in-progress')
  })

  it('is completed once the end time has passed', () => {
    expect(displayStatus(booking, at('10:20'))).toBe('completed')
  })

  it('is cancelled whatever the time', () => {
    expect(displayStatus({ ...booking, status: 'cancelled' }, at('09:00'))).toBe('cancelled')
  })

  it('counts upcoming and in-progress bookings as active', () => {
    expect(isActive(booking, at('09:00'))).toBe(true)
    expect(isActive(booking, at('10:10'))).toBe(true)
    expect(isActive(booking, at('10:30'))).toBe(false)
  })
})