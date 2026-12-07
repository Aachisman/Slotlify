import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SlotPicker from './SlotPicker.jsx'

const slots = [
  { time: '09:00', startsAt: '2026-12-07T03:30:00.000Z' },
  { time: '13:30', startsAt: '2026-12-07T08:00:00.000Z' },
]

describe('SlotPicker', () => {
  it('shows each free time in 12-hour format', () => {
    render(<SlotPicker slots={slots} selectedSlot={null} onSelect={() => {}} />)

    expect(screen.getByRole('button', { name: '9:00 AM' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1:30 PM' })).toBeInTheDocument()
  })

  it('tells the parent which slot was clicked', async () => {
    const onSelect = vi.fn()
    render(<SlotPicker slots={slots} selectedSlot={null} onSelect={onSelect} />)

    await userEvent.click(screen.getByRole('button', { name: '1:30 PM' }))

    expect(onSelect).toHaveBeenCalledWith(slots[1])
  })

  it('marks the selected slot', () => {
    render(<SlotPicker slots={slots} selectedSlot={slots[0]} onSelect={() => {}} />)

    expect(screen.getByRole('button', { name: '9:00 AM' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '1:30 PM' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('shows a message when there are no free times', () => {
    render(<SlotPicker slots={[]} selectedSlot={null} onSelect={() => {}} />)

    expect(screen.getByText(/no free times/i)).toBeInTheDocument()
  })
})
