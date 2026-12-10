import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import QuoteStatusBadge from './QuoteStatusBadge'

describe('QuoteStatusBadge (spec M4-06, M5-01 AC-6, M5-02 AC-2)', () => {
  it.each([
    ['sent', 'Valid', 'info'],
    ['accepted', 'Accepted', 'success'],
    ['rejected', 'Declined', 'destructive'],
    ['expired', 'Expired', 'warning'],
    ['draft', 'Draft', 'secondary'],
  ] as const)('shows %s as "%s" in the %s tone', (status, label, tone) => {
    render(<QuoteStatusBadge status={status} />)

    expect(screen.getByText(label)).toHaveAttribute('data-tone', tone)
    expect(screen.getByText(label)).toHaveAttribute('data-status', status)
  })
})
