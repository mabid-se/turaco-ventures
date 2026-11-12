import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import WhatWeOffer from './WhatWeOffer'

describe('WhatWeOffer (spec M1-02 AC-1)', () => {
  it('links the four offers', () => {
    render(<WhatWeOffer />)

    const section = screen.getByRole('region', { name: 'Everything for a trip in Pakistan, in one place' })
    expect(within(section).getByText('What we offer')).toBeInTheDocument()
    expect(
      within(section)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['Group trips', 'Custom trips', 'Hotels', 'Transport'])
    expect(within(section).getByRole('link', { name: 'See trips' })).toHaveAttribute('href', '/trips')
    expect(within(section).getByRole('link', { name: 'Plan a custom trip' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&category=custom',
    )
    expect(within(section).getByRole('link', { name: 'See hotels' })).toHaveAttribute('href', '/hotels')
    expect(within(section).getByRole('link', { name: 'See transport' })).toHaveAttribute('href', '/transport')
  })
})
