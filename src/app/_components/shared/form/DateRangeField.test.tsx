import DateRangeField, { type DateRange } from '@/app/_components/shared/form/DateRangeField'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axeViolations } from '@/test/axe'

type Props = { initial?: DateRange | null; error?: string; onChange?: (value: DateRange) => void }

const Harness = ({ initial = null, error, onChange }: Props) => {
  const [value, setValue] = useState(initial)
  return (
    <DateRangeField
      label="Dates"
      value={value}
      month="2026-11-17"
      error={error}
      onChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
    />
  )
}

describe('DateRangeField (spec M4-08 AC-2, AC-8)', () => {
  it('is a button named by its label that asks for the dates until a range is picked', () => {
    render(<Harness />)

    expect(screen.getByRole('button', { name: 'Dates' })).toHaveTextContent('Choose the dates')
  })

  it('takes the start on the first click and the end on the second, then closes', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)

    await userEvent.click(screen.getByRole('button', { name: 'Dates' }))
    const calendar = await screen.findByRole('dialog', { name: 'Choose the period' })
    await userEvent.click(within(calendar).getByRole('button', { name: /November 15th, 2026/ }))
    expect(onChange).not.toHaveBeenCalled()
    expect(within(calendar).getByText('Now choose the last day')).toBeInTheDocument()
    await userEvent.click(within(calendar).getByRole('button', { name: /November 1st, 2026/ }))

    expect(onChange).toHaveBeenCalledWith({ from: '2026-11-01', to: '2026-11-15' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dates' })).toHaveTextContent('November 1st to 15th, 2026')
  })

  it('shows an error under the field, tied to the button', () => {
    render(<Harness initial={{ from: '2024-11-01', to: '2026-11-15' }} error="Too long" />)

    const button = screen.getByRole('button', { name: 'Dates' })
    expect(button).toHaveAttribute('aria-invalid', 'true')
    expect(button).toHaveAccessibleDescription('Too long')
    expect(button).toHaveTextContent('November 1st, 2024 to November 15th, 2026')
  })
})

describe('DateRangeField accessibility (spec M7-01 AC-7, AC-8, AC-11)', () => {
  it('has no problems axe can find, with an error shown', async () => {
    const { container } = render(<Harness initial={{ from: '2024-11-01', to: '2026-11-15' }} error="Too long" />)

    expect(await axeViolations(container)).toEqual([])
  })
})
