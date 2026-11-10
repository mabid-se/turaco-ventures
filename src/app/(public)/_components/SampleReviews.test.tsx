import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import SampleReviews from './SampleReviews'

describe('SampleReviews (spec M1-01 AC-9)', () => {
  it('marks the reviews as samples and shows two with stars, names and formatted dates', () => {
    render(<SampleReviews />)

    const section = screen.getByRole('region', { name: 'Groups come back with stories, not complaints' })
    expect(within(section).getByText('Sample reviews')).toBeInTheDocument()
    expect(
      within(section).getByRole('img', {
        name: 'A Turaco Ventures group of about 30 travellers at the Nanga Parbat viewpoint',
      }),
    ).toBeInTheDocument()
    expect(within(section).getByText(/6-day Skardu group at the Nanga Parbat viewpoint/)).toBeInTheDocument()

    const reviews = within(section).getAllByRole('listitem')
    expect(reviews).toHaveLength(2)
    expect(within(reviews[0]!).getByLabelText('5 out of 5 stars')).toBeInTheDocument()
    expect(within(reviews[0]!).getByText(/We took 42 students to Naran/)).toBeInTheDocument()
    expect(within(reviews[0]!).getByText('Imran Qureshi')).toBeInTheDocument()
    expect(within(reviews[0]!).getByText(/school teacher · Naran trip, June 12th, 2026/)).toBeInTheDocument()
    expect(within(reviews[1]!).getByText(/family of five · Neelum Valley, August 6th, 2026/)).toBeInTheDocument()
  })
})
