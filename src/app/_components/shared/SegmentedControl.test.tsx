import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import SegmentedControl from '@/app/_components/shared/SegmentedControl'

const OPTIONS = [
  { value: 'table', label: 'Table' },
  { value: 'board', label: 'Board' },
] as const

describe('SegmentedControl (spec M4-01 AC-1, AC-12)', () => {
  it('names the group and presses the chosen option', () => {
    render(<SegmentedControl label="View" options={OPTIONS} value="board" onChange={() => {}} />)

    expect(screen.getByRole('group', { name: 'View' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Board' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Table' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('reports the option pressed', async () => {
    const onChange = vi.fn()
    render(<SegmentedControl label="View" options={OPTIONS} value="board" onChange={onChange} />)

    await userEvent.click(screen.getByRole('button', { name: 'Table' }))
    expect(onChange).toHaveBeenCalledWith('table')
  })

  it('presses nothing when no option has the value', () => {
    render(<SegmentedControl label="View" options={OPTIONS} value={null} onChange={() => {}} />)
    expect(screen.queryByRole('button', { pressed: true })).not.toBeInTheDocument()
  })
})
