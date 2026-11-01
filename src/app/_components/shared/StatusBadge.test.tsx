import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { STATUS_TONES, StatusBadge } from './StatusBadge'

describe('StatusBadge', () => {
  it('renders the label with data-tone and data-status', () => {
    render(<StatusBadge tone="success" label="Won" status="won" />)

    const badge = screen.getByText('Won')
    expect(badge).toHaveAttribute('data-tone', 'success')
    expect(badge).toHaveAttribute('data-status', 'won')
  })

  it('supports every tone from DESIGN.md', () => {
    expect(STATUS_TONES).toEqual([
      'default',
      'secondary',
      'outline',
      'success',
      'warning',
      'info',
      'destructive',
      'inverse',
    ])
    for (const tone of STATUS_TONES) {
      const { unmount } = render(<StatusBadge tone={tone} label={tone} />)
      expect(screen.getByText(tone)).toHaveAttribute('data-tone', tone)
      expect(screen.getByText(tone)).not.toHaveAttribute('data-status')
      unmount()
    }
  })
})
