import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import HowItWorks from './HowItWorks'

describe('HowItWorks (spec M1-01 AC-9)', () => {
  it('shows three numbered steps, the included items and Start your quote', () => {
    render(<HowItWorks />)

    const section = screen.getByRole('region', { name: 'From first message to the mountains in three steps' })
    expect(
      within(section)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['Tell us your plan', 'Get your quote on WhatsApp', 'Pack your bags'])
    expect(within(section).getByText('01')).toBeInTheDocument()
    expect(within(section).getByText('03')).toBeInTheDocument()

    const included = within(section).getByRole('list', { name: 'Included on every group trip' })
    expect(
      within(included)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Transport', 'Hotel stays', 'Meals', 'Tour guide', 'First aid'])
    expect(within(section).getByRole('link', { name: 'Start your quote' })).toHaveAttribute('href', '/request-quote')
  })
})
