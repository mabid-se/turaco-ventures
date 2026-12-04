import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import type { SeasonMonth } from '@/lib/destinations'

import SeasonGrid from './SeasonGrid'

const ALL_POSSIBLE: SeasonMonth[] = Array.from({ length: 12 }, () => 'possible')

const Harness = ({ error }: { error?: string }) => {
  const [months, setMonths] = useState(ALL_POSSIBLE)
  return <SeasonGrid value={months} onChange={setMonths} error={error} />
}

describe('SeasonGrid, the best season (spec M3-03 AC-6, M3-08 Q11 F)', () => {
  it('shows a radio for each month in the Best, Possible and Closed rows, with the current choice', () => {
    render(<Harness />)

    expect(screen.getByRole('table', { name: 'Season by month' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(36)
    expect(screen.getByRole('radio', { name: 'January: possible' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'January: best' })).not.toBeChecked()
    expect(screen.getByText(/Shown on the website as/)).toHaveTextContent('Shown on the website as No best months yet')
  })

  it('updates the website line as months are marked', async () => {
    render(<Harness />)

    for (const month of ['May', 'June', 'July', 'August', 'September']) {
      await userEvent.click(screen.getByRole('radio', { name: `${month}: best` }))
    }
    await userEvent.click(screen.getByRole('radio', { name: 'January: closed' }))

    expect(screen.getByText(/Shown on the website as/)).toHaveTextContent('Shown on the website as May–Sep')
    expect(screen.getByRole('radio', { name: 'January: closed' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'January: possible' })).not.toBeChecked()
  })

  it('shows the message when no month is best', () => {
    render(<Harness error="Mark at least one best month" />)

    expect(screen.getByText('Mark at least one best month')).toBeInTheDocument()
  })
})
