import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route } from 'react-router'
import { ApiError } from '../api/client.js'
import { getService } from '../api/services.js'
import { getWorkingHours } from '../api/workingHours.js'
import { getSlots } from '../api/slots.js'
import { createBooking } from '../api/bookings.js'
import BookingPage from './BookingPage.jsx'
import { renderWithProviders, customer } from '../test/renderWithProviders.jsx'

vi.mock('../api/services.js', () => ({ getService: vi.fn() }))
vi.mock('../api/workingHours.js', () => ({ getWorkingHours: vi.fn() }))
vi.mock('../api/slots.js', () => ({ getSlots: vi.fn() }))
vi.mock('../api/bookings.js', () => ({ createBooking: vi.fn() }))

const service = { id: 's1', name: 'General Consultation', durationMinutes: 15, price: 500 }
const openEveryDay = Array.from({ length: 7 }, (_, i) => ({
  weekday: i + 1, dayName: `Day ${i + 1}`, isOpen: true, start: '09:00', end: '18:00',
}))
const slots = [
  { time: '09:00', startsAt: '2030-01-01T03:30:00.000Z', endsAt: '2030-01-01T03:45:00.000Z' },
  { time: '09:15', startsAt: '2030-01-01T03:45:00.000Z', endsAt: '2030-01-01T04:00:00.000Z' },
]

function renderBookingPage() {
  renderWithProviders(<BookingPage />, {
    user: customer,
    route: '/book/s1',
    path: '/book/:serviceId',
    extraRoutes: <Route path="/my-bookings" element={<p>My bookings page</p>} />,
  })
}

describe('BookingPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getService.mockResolvedValue({ service })
    getWorkingHours.mockResolvedValue({ workingHours: openEveryDay })
    getSlots.mockResolvedValue({ slots })
  })

  it('books the chosen slot and goes to My bookings', async () => {
    createBooking.mockResolvedValue({ booking: {} })
    renderBookingPage()

    await userEvent.click(await screen.findByRole('button', { name: '9:15 AM' }))
    await userEvent.type(screen.getByLabelText(/notes for the doctor/i), 'Fever')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))

    expect(createBooking).toHaveBeenCalledWith({ serviceId: 's1', startsAt: slots[1].startsAt, notes: 'Fever' })
    expect(await screen.findByText('My bookings page')).toBeInTheDocument()
  })

  it('shows a message and reloads the slots when the slot was just taken', async () => {
    createBooking.mockRejectedValue(new ApiError(409, 'Sorry, this slot was just booked by someone else'))
    renderBookingPage()

    await userEvent.click(await screen.findByRole('button', { name: '9:00 AM' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/just taken/i)
    expect(screen.queryByRole('button', { name: 'Confirm booking' })).not.toBeInTheDocument()
    await waitFor(() => expect(getSlots).toHaveBeenCalledTimes(2)) // loaded again
  })

  it('says so when the service does not exist', async () => {
    getService.mockRejectedValue(new ApiError(404, 'Service not found'))
    renderBookingPage()

    expect(await screen.findByText('This service is not available.')).toBeInTheDocument()
  })
})
