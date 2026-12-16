import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import AboutFigures from './AboutFigures'

describe('AboutFigures (spec M1-08 AC-9)', () => {
  it('shows the four real figures under "Turaco Ventures in numbers", without a placeholder badge', () => {
    render(<AboutFigures />)

    const section = screen.getByRole('region', { name: 'Turaco Ventures in numbers' })
    const terms = within(section).getAllByRole('term')
    const values = within(section).getAllByRole('definition')
    expect(terms.map((term, index) => `${term.textContent}: ${values[index]?.textContent}`)).toEqual([
      'Founded in April: 2018',
      'Trips run: 235',
      'Travellers: 7,380',
      'Destinations: 14',
    ])
    expect(within(section).queryByText('Placeholder numbers')).not.toBeInTheDocument()
  })
})
