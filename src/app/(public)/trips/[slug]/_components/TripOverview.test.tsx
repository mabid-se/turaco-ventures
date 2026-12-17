import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { naranTrip } from '@/test/handlers/trips'

import TripInclusions from './TripInclusions'
import TripOverview from './TripOverview'

describe('TripOverview (spec M1-04 AC-6)', () => {
  it('splits the description and lists the highlights', () => {
    render(<TripOverview trip={naranTrip} />)

    const overview = screen.getByRole('region', { name: 'About this trip' })
    expect(within(overview).getByText('Our weekly group trip.')).toBeInTheDocument()
    expect(within(overview).getByText('Guides, hotels and transport are arranged.')).toBeInTheDocument()
    expect(
      within(within(overview).getByRole('list', { name: 'Highlights' }))
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Jeep ride to Saif-ul-Malook Lake', 'Babusar Top at 4,173 m'])
  })

  it('shows a description written in the text editor formatted (spec M3-03 AC-7, M7-15 AC-8)', () => {
    const description = '<p>A <em>slow</em> trip with <strong>two nights</strong> in Naran.</p>'
    render(<TripOverview trip={{ ...naranTrip, description }} />)

    const overview = within(screen.getByRole('region', { name: 'About this trip' }))
    expect(overview.getByText('slow').tagName).toBe('EM')
    expect(overview.getByText('two nights').tagName).toBe('STRONG')
  })

  it('hides the highlights when there are none', () => {
    render(<TripOverview trip={{ ...naranTrip, highlights: [] }} />)

    expect(screen.queryByRole('list', { name: 'Highlights' })).not.toBeInTheDocument()
  })
})

describe('TripInclusions (spec M1-04 AC-7)', () => {
  const list = (name: string) =>
    within(screen.getByRole('region', { name }))
      .getAllByRole('listitem')
      .map((item) => item.textContent)

  it('splits what is included and what is not', () => {
    render(<TripInclusions inclusions={naranTrip.inclusions} />)

    expect(screen.getByRole('heading', { level: 2, name: 'Included and not included' })).toBeInTheDocument()
    expect(list('Included')).toEqual(['Transport from Lahore', '2 nights in a Naran hotel'])
    expect(list('Not included')).toEqual(['Lunch'])
  })

  it('hides an empty card and the section when both are empty', () => {
    const included = naranTrip.inclusions.filter((item) => item.kind === 'included')
    const { rerender } = render(<TripInclusions inclusions={included} />)
    expect(screen.queryByRole('region', { name: 'Not included' })).not.toBeInTheDocument()

    rerender(<TripInclusions inclusions={[]} />)
    expect(screen.queryByRole('heading', { name: 'Included and not included' })).not.toBeInTheDocument()
  })
})
