import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import DateRangeChip, { type ChipRange } from './DateRangeChip'

const EMPTY = { from: '', to: '' }
const PRESETS = [
  { label: 'This month', range: { from: '2026-12-01', to: '2026-12-31' } },
  { label: 'Next 3 months', range: { from: '2026-12-10', to: '2027-03-10' } },
]

const Harness = ({ initial = EMPTY, onChange }: { initial?: ChipRange; onChange?: (range: ChipRange) => void }) => {
  const [value, setValue] = useState(initial)
  return (
    <DateRangeChip
      name="Start date"
      value={value}
      month="2026-12-10"
      presets={PRESETS}
      summary="Runs starting"
      onChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
    />
  )
}

const chip = () => screen.getByRole('button', { name: /^Start date/ })

describe('DateRangeChip (spec M6-01 AC-3, mockup m6-01 start-date chip)', () => {
  it('reads the filter name while empty, and the range, or its open end, once set', () => {
    const { unmount } = render(<Harness />)
    expect(chip()).toHaveTextContent(/^Start date$/)
    unmount()

    render(<Harness initial={{ from: '2026-12-01', to: '2026-12-31' }} />)
    expect(chip()).toHaveTextContent('Start date: December 1st to 31st, 2026')
  })

  it('says "from" or "to" when only one end is set', () => {
    const { unmount } = render(<Harness initial={{ from: '2026-12-10', to: '' }} />)
    expect(chip()).toHaveTextContent('Start date: from December 10th, 2026')
    unmount()

    render(<Harness initial={{ from: '', to: '2027-01-31' }} />)
    expect(chip()).toHaveTextContent('Start date: to January 31st, 2027')
  })

  it('picks the first and last day in either order', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)

    await userEvent.click(chip())
    const panel = await screen.findByRole('dialog', { name: 'Start date' })
    await userEvent.click(within(panel).getByRole('button', { name: /December 20th, 2026/ }))
    expect(within(panel).getByText('Now choose the last day')).toBeInTheDocument()
    await userEvent.click(within(panel).getByRole('button', { name: /December 3rd, 2026/ }))

    expect(onChange).toHaveBeenLastCalledWith({ from: '2026-12-03', to: '2026-12-20' })
    expect(chip()).toHaveTextContent('Start date: December 3rd to 20th, 2026')
  })

  it('offers the presets, Clear and Done', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)

    await userEvent.click(chip())
    const panel = await screen.findByRole('dialog', { name: 'Start date' })
    await userEvent.click(within(panel).getByRole('button', { name: 'This month' }))
    expect(onChange).toHaveBeenLastCalledWith({ from: '2026-12-01', to: '2026-12-31' })
    expect(within(panel).getByText('Runs starting December 1st to 31st, 2026')).toBeInTheDocument()

    await userEvent.click(within(panel).getByRole('button', { name: 'Clear' }))
    expect(onChange).toHaveBeenLastCalledWith(EMPTY)

    await userEvent.click(within(panel).getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
