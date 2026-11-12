import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import AboutCta from './AboutCta'

describe('AboutCta (spec M1-02 AC-1)', () => {
  it('links the call to action to the quote form and WhatsApp', () => {
    render(<AboutCta />)

    const section = screen.getByRole('region', { name: 'Tell us where you want to go' })
    expect(
      within(section).getByText('Send a quote request in about two minutes, or message us on WhatsApp.'),
    ).toBeInTheDocument()
    expect(within(section).getByRole('link', { name: 'Request a quote' })).toHaveAttribute('href', '/request-quote')
    expect(within(section).getByRole('link', { name: 'WhatsApp us' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
  })
})
