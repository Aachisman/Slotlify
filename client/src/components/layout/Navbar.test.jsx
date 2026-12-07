import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import Navbar from './Navbar.jsx'
import { renderWithProviders, customer, admin } from '../../test/renderWithProviders.jsx'

describe('Navbar', () => {
  it('shows Log in and Register to visitors', () => {
    renderWithProviders(<Navbar />)

    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Register' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'My bookings' })).not.toBeInTheDocument()
  })

  it('hides admin links from customers', () => {
    renderWithProviders(<Navbar />, { user: customer })

    expect(screen.getByRole('link', { name: 'My bookings' })).toBeInTheDocument()
    expect(screen.getByText('Hi, Riya')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Manage services' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'All bookings' })).not.toBeInTheDocument()
  })

  it('shows admin links to admins', () => {
    renderWithProviders(<Navbar />, { user: admin })

    expect(screen.getByRole('link', { name: 'Manage services' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All bookings' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Hours' })).toBeInTheDocument()
  })
})
