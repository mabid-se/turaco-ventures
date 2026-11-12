import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import WhyTravelWithUs from './WhyTravelWithUs'

describe('WhyTravelWithUs (spec M1-02 AC-1)', () => {
  it('shows six reasons', () => {
    render(<WhyTravelWithUs />)

    const section = screen.getByRole('region', { name: 'A small team that knows the north' })
    expect(within(section).getByText('Why travel with us')).toBeInTheDocument()
    expect(
      within(section)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual([
      'A real person on WhatsApp',
      'Clear prices in PKR',
      'Guides who know the way',
      'Safety first',
      'Hotels we know',
      'Groups of every size',
    ])
    expect(within(section).getByText(/No payment until you confirm\./)).toBeInTheDocument()
  })
})
