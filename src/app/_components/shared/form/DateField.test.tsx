import DateField from '@/app/_components/shared/form/DateField'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axeViolations } from '@/test/axe'

type Props = { initial?: string; min?: string; month?: string; error?: string; onChange?: (value: string) => void }

/** The field as a form uses it: the value lives outside, as react-hook-form's Controller keeps it. */
const Harness = ({ initial = '', min = '2026-11-14', month, error, onChange }: Props) => {
  const [value, setValue] = useState(initial)
  return (
    <DateField
      label="Check-in"
      value={value}
      min={min}
      month={month}
      error={error}
      onChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
    />
  )
}

describe('DateField (spec M1-05 AC-7, Decision Q1)', () => {
  it('is a button named by its label that shows "Choose a date" until a date is picked', () => {
    render(<Harness />)

    const button = screen.getByRole('button', { name: 'Check-in' })
    expect(button).toHaveTextContent('Choose a date')
    expect(button).toHaveAttribute('data-empty', 'true')
  })

  it('opens the calendar on the earliest month, picks a date and shows it as November 20th, 2026', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)

    await userEvent.click(screen.getByRole('button', { name: 'Check-in' }))
    const calendar = await screen.findByRole('dialog', { name: 'Choose the check-in date' })
    expect(within(calendar).getByRole('grid', { name: 'November 2026' })).toBeInTheDocument()

    await userEvent.click(within(calendar).getByRole('button', { name: /November 20th, 2026/ }))

    expect(onChange).toHaveBeenCalledWith('2026-11-20')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const button = screen.getByRole('button', { name: 'Check-in' })
    expect(button).toHaveTextContent('November 20th, 2026')
    expect(button).toHaveAttribute('data-empty', 'false')
    expect(button).toHaveFocus()
  })

  it('opens on the chosen month with that day selected', async () => {
    render(<Harness initial="2026-12-05" />)

    await userEvent.click(screen.getByRole('button', { name: 'Check-in' }))
    const calendar = await screen.findByRole('dialog', { name: 'Choose the check-in date' })

    expect(within(calendar).getByRole('grid', { name: 'December 2026' })).toBeInTheDocument()
    expect(within(calendar).getByRole('button', { name: /December 5th, 2026/ })).toHaveAttribute(
      'data-selected-single',
      'true',
    )
  })

  it('opens on the given month when nothing is chosen (check-out opens on the check-in month)', async () => {
    render(<Harness month="2027-01-08" />)

    await userEvent.click(screen.getByRole('button', { name: 'Check-in' }))
    const calendar = await screen.findByRole('dialog', { name: 'Choose the check-in date' })

    expect(within(calendar).getByRole('grid', { name: 'January 2027' })).toBeInTheDocument()
  })

  it('disables the days before the earliest date', async () => {
    render(<Harness min="2026-11-14" />)

    await userEvent.click(screen.getByRole('button', { name: 'Check-in' }))
    const calendar = await screen.findByRole('dialog', { name: 'Choose the check-in date' })

    expect(within(calendar).getByRole('button', { name: /November 13th, 2026/ })).toBeDisabled()
    expect(within(calendar).getByRole('button', { name: /November 14th, 2026/ })).toBeEnabled()
  })

  it('marks the button invalid and links the error', () => {
    render(<Harness error="Choose a check-in date" />)

    const button = screen.getByRole('button', { name: 'Check-in' })
    expect(button).toHaveAttribute('aria-invalid', 'true')
    expect(button).toHaveAccessibleDescription('Choose a check-in date')
  })

  it('disables the days after the latest date (spec M2-07, date of birth up to today)', async () => {
    render(<DateField label="Date of birth" value="" onChange={() => {}} max="2026-11-20" month="2026-11-01" />)

    await userEvent.click(screen.getByRole('button', { name: 'Date of birth' }))
    const calendar = await screen.findByRole('dialog', { name: 'Choose the date of birth' })

    expect(within(calendar).getByRole('button', { name: /November 20th, 2026/ })).toBeEnabled()
    expect(within(calendar).getByRole('button', { name: /November 21st, 2026/ })).toBeDisabled()
  })

  it('moves to a month and year from the caption dropdowns, between the earliest and latest years (spec M2-07)', async () => {
    const onChange = vi.fn()
    const Birth = () => {
      const [value, setValue] = useState('')
      return (
        <DateField
          label="Date of birth"
          value={value}
          min="1900-01-01"
          max="2026-11-30"
          month="2000-01-01"
          pickYear
          onChange={(next) => {
            setValue(next)
            onChange(next)
          }}
        />
      )
    }
    render(<Birth />)

    await userEvent.click(screen.getByRole('button', { name: 'Date of birth' }))
    const calendar = await screen.findByRole('dialog', { name: 'Choose the date of birth' })
    expect(within(calendar).getByRole('combobox', { name: 'Month' })).toHaveTextContent('January')
    expect(within(calendar).getByRole('combobox', { name: 'Year' })).toHaveTextContent('2000')

    await userEvent.click(within(calendar).getByRole('combobox', { name: 'Year' }))
    const years = await screen.findByRole('listbox', { name: 'Year' })
    const yearOptions = within(years).getAllByRole('option')
    expect(yearOptions[0]).toHaveTextContent('2026')
    expect(yearOptions.at(-1)).toHaveTextContent('1900')
    await userEvent.click(within(years).getByRole('option', { name: '1994' }))
    await userEvent.click(within(calendar).getByRole('combobox', { name: 'Month' }))
    await userEvent.click(
      within(await screen.findByRole('listbox', { name: 'Month' })).getByRole('option', { name: 'March' }),
    )

    expect(within(calendar).getByRole('grid', { name: 'March 1994' })).toBeInTheDocument()
    await userEvent.click(within(calendar).getByRole('button', { name: /March 14th, 1994/ }))
    expect(onChange).toHaveBeenCalledWith('1994-03-14')
  })

  it('can be disabled: the button cannot open the calendar (spec M1-06 AC-3, "Not decided yet")', async () => {
    render(<DateField label="Start date" value="" onChange={() => {}} disabled />)

    const button = screen.getByRole('button', { name: 'Start date' })
    expect(button).toBeDisabled()
    await userEvent.click(button)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('DateField accessibility (spec M7-01 AC-7, AC-8, AC-11)', () => {
  it('has no problems axe can find, with an error shown', async () => {
    const { container } = render(<Harness error="Choose a check-in date" />)

    expect(await axeViolations(container)).toEqual([])
  })
})
