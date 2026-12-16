import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import AudienceTiles from './AudienceTiles'

describe('AudienceTiles (spec M1-01 AC-5)', () => {
  it('lists seven tiles in order with API category links', () => {
    render(<AudienceTiles />)

    const section = screen.getByRole('region', { name: 'Trips for every kind of traveller' })
    expect(within(section).getByText('Who we travel with')).toBeInTheDocument()
    const links = within(section)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))
    expect(links).toEqual([
      '/trips?category=students',
      '/trips?category=families',
      '/trips?category=honeymoon',
      '/trips?category=friends_and_solo',
      '/trips?category=corporate',
      '/trips?category=visitors_from_abroad',
      '/request-quote?need=trip&category=custom',
    ])
    expect(within(section).getByRole('link', { name: /Students\s*School, college and university trips/ })).toBeVisible()
    expect(within(section).getByRole('link', { name: /Visitors from abroad/ })).toBeVisible()
  })

  it('stays on the page background unless asked for the sand band (spec M1-08 AC-1)', () => {
    const { rerender } = render(<AudienceTiles />)
    const section = () => screen.getByRole('region', { name: 'Trips for every kind of traveller' })
    expect(section()).toHaveAttribute('data-tone', 'plain')

    rerender(<AudienceTiles tone="muted" />)
    expect(section()).toHaveAttribute('data-tone', 'muted')
  })

  it('links the custom trip tile to the quote form', () => {
    render(<AudienceTiles />)

    const custom = screen.getByRole('link', { name: /Custom trip/ })
    expect(custom).toHaveAttribute('href', '/request-quote?need=trip&category=custom')
    expect(within(custom).getByText('Plan my trip')).toBeInTheDocument()
  })
})
