import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { MoneyText } from './MoneyText'

describe('MoneyText', () => {
  it('shows the PKR amount with tabular figures', () => {
    render(<MoneyText amount={45000} />)

    expect(screen.getByText('PKR 45,000')).toHaveClass('tabular-nums')
  })

  it('shows negatives the way formatPKR does', () => {
    render(<MoneyText amount={-12500} />)

    expect(screen.getByText('- PKR 12,500')).toBeInTheDocument()
  })

  it('adds the From prefix', () => {
    render(<MoneyText amount={16500} from />)

    expect(screen.getByText('From PKR 16,500')).toBeInTheDocument()
  })

  it('shows Price on request for null and for a value that is not a number', () => {
    const { rerender } = render(<MoneyText amount={null} from />)
    expect(screen.getByText('Price on request')).toBeInTheDocument()

    rerender(<MoneyText amount={Number.NaN} />)
    expect(screen.getByText('Price on request')).toBeInTheDocument()
  })
})
