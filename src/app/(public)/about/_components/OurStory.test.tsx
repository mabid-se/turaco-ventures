import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import OurStory from './OurStory'

describe('OurStory (spec M1-02 AC-1, Decision 4)', () => {
  it('tells the story in three paragraphs without the draft badge', () => {
    render(<OurStory />)

    const section = screen.getByRole('region', { name: 'Started by travellers, for travellers' })
    expect(within(section).getByText('Our story')).toBeInTheDocument()
    expect(within(section).getByText(/began with a few friends planning trips to Naran and Hunza/)).toBeInTheDocument()
    expect(within(section).getByText(/Today we run group departures in the season/)).toBeInTheDocument()
    expect(within(section).getByText(/We travel the roads we sell\./)).toBeInTheDocument()
    expect(within(section).queryByText('Draft text')).not.toBeInTheDocument()
  })

  it('shows the captioned group photo', () => {
    render(<OurStory />)

    expect(
      screen.getByRole('img', { name: 'A Turaco Ventures group of about 30 travellers at the Nanga Parbat viewpoint' }),
    ).toBeInTheDocument()
    expect(screen.getByText('6-day Skardu group at the Nanga Parbat viewpoint, March 2026')).toBeInTheDocument()
  })
})
