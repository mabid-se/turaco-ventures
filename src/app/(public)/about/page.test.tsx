import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import AboutPage, { metadata } from './page'

describe('About page (spec M1-02 AC-1, AC-2)', () => {
  it('exports the title, description and canonical URL', () => {
    expect(metadata.title).toBe('About us | Turaco Ventures')
    expect(metadata.description).toBe(
      'Turaco Ventures is a domestic tour company from Islamabad: group trips to the northern valleys, custom trips, hotels and transport across Pakistan.',
    )
    expect(metadata.alternates?.canonical).toBe('/about')
    expect(metadata.robots).toBeUndefined()
  })

  it('renders the sections in order, without the placeholder figures', () => {
    render(<AboutPage />)

    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'Started by travellers, for travellers',
      'Everything for a trip in Pakistan, in one place',
      'Trips for every kind of traveller',
      'A small team that knows the north',
      'Tell us where you want to go',
    ])
    expect(screen.queryByText('Turaco Ventures in numbers')).not.toBeInTheDocument()
    expect(screen.queryByText('Placeholder numbers')).not.toBeInTheDocument()
  })
})
