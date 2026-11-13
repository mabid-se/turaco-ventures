import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { naranDetail } from '@/test/handlers/destinations'

import SeasonStrip from './SeasonStrip'

describe('SeasonStrip (spec M1-03 AC-7)', () => {
  it('marks each month with its season and hides the strip from screen readers', () => {
    render(<SeasonStrip months={naranDetail.seasonMonths} />)

    // The strip is aria-hidden (the sentence carries the meaning), so it is queried with hidden: true.
    const months = screen.getAllByRole('listitem', { hidden: true }).slice(0, 12)
    expect(months.map((month) => month.textContent).join('')).toBe('JFMAMJJASOND')
    expect(months.map((month) => month.getAttribute('data-season'))).toEqual(naranDetail.seasonMonths)
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })

  it('shows the legend', () => {
    render(<SeasonStrip months={naranDetail.seasonMonths} />)

    expect(screen.getByText('Best')).toBeInTheDocument()
    expect(screen.getByText('Possible')).toBeInTheDocument()
    expect(screen.getByText('Most hotels closed')).toBeInTheDocument()
  })
})
