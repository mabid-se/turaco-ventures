import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axeViolations } from '@/test/axe'

const DESTINATIONS = [
  { value: '', label: 'Choose a destination' },
  ...['Hunza Valley', 'Skardu', 'Swat Valley', 'Naran Kaghan Valley', 'Murree', 'Neelum Valley', 'Chitral'].map(
    (name) => ({ value: name.toLowerCase().replaceAll(' ', '-'), label: name }),
  ),
  { value: 'other', label: 'Somewhere else, or not sure yet' },
]

const SORT = [
  { value: 'departure', label: 'Next departure' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
]

const HOTELS = [
  { value: '', label: 'Let us choose' },
  { label: 'Hunza Valley', options: [{ value: 'apricot', label: 'Apricot Garden Hotel' }] },
  {
    label: 'Swat Valley',
    options: [
      { value: 'kalam', label: 'Kalam Valley Cottages' },
      { value: 'malam', label: 'Malam Jabba Resort' },
      { value: 'fizza', label: 'Fizagat Park Hotel' },
      { value: 'serena', label: 'Swat Serena' },
      { value: 'white', label: 'White Palace' },
      { value: 'rock', label: 'Rock City Resort' },
    ],
  },
]

type HarnessProps = {
  label?: string
  options?: Parameters<typeof ComboboxField>[0]['options']
  initial?: string
  onChange?: (value: string) => void
}

/** The field as a form drives it: controlled, so the trigger shows what was picked. */
const Harness = ({ label = 'Destination', options = DESTINATIONS, initial = '', onChange = vi.fn() }: HarnessProps) => {
  const [value, setValue] = useState(initial)
  return (
    <ComboboxField
      label={label}
      options={options}
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange(next)
      }}
    />
  )
}

const optionNames = () => screen.getAllByRole('option').map((option) => option.textContent)

describe('ComboboxField (spec M2-13)', () => {
  it('opens with search focused and the choice selected (AC-1)', async () => {
    const user = userEvent.setup()
    render(<Harness initial="skardu" />)

    await user.click(screen.getByRole('combobox', { name: 'Destination' }))

    expect(screen.getByRole('combobox', { name: 'Search destination' })).toHaveFocus()
    expect(screen.getByRole('combobox', { name: 'Search destination' })).toHaveAttribute(
      'placeholder',
      'Search destination',
    )
    const skardu = screen.getByRole('option', { name: 'Skardu' })
    expect(skardu).toHaveAttribute('aria-checked', 'true')
    expect(skardu).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('option', { name: 'Murree' })).toHaveAttribute('aria-checked', 'false')
  })

  it('filters by label in any case and shows "No matches" (AC-2)', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('combobox', { name: 'Destination' }))

    await user.type(screen.getByRole('combobox', { name: 'Search destination' }), 'HUN')
    expect(optionNames()).toEqual(['Hunza Valley'])

    await user.type(screen.getByRole('combobox', { name: 'Search destination' }), 'zzz')
    expect(screen.queryByRole('option')).not.toBeInTheDocument()
    expect(screen.getByText('No matches')).toBeInTheDocument()
  })

  it('moves with the arrows, picks with Enter, and Escape closes without a change (AC-3)', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Harness initial="hunza-valley" onChange={onChange} />)
    const trigger = screen.getByRole('combobox', { name: 'Destination' })

    await user.click(trigger)
    await user.keyboard('{ArrowDown}{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(onChange).not.toHaveBeenCalled()

    await user.keyboard('{Enter}')
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenCalledWith('swat-valley')
    expect(trigger).toHaveFocus()
  })

  it('shows the picked label, closes, and calls onChange with the value (AC-4)', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)

    await user.click(screen.getByRole('combobox', { name: 'Destination' }))
    await user.click(screen.getByRole('option', { name: 'Naran Kaghan Valley' }))

    expect(onChange).toHaveBeenCalledWith('naran-kaghan-valley')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Destination' })).toHaveTextContent('Naran Kaghan Valley')
  })

  it('shows the placeholder muted, and marks a required field invalid with the inline error (AC-5)', () => {
    render(
      <ComboboxField
        label="Vehicle"
        placeholder="Choose a vehicle"
        options={SORT}
        value=""
        onChange={vi.fn()}
        required
        error="Choose a vehicle"
      />,
    )

    const trigger = screen.getByRole('combobox', { name: /Vehicle/ })
    expect(trigger).toHaveTextContent('Choose a vehicle')
    expect(trigger).toHaveAttribute('data-empty', 'true')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAttribute('aria-required', 'true')
    expect(trigger).toHaveAccessibleDescription('Choose a vehicle')
  })

  it('shows group headings, searches every group and hides a group with no match (AC-6)', async () => {
    const user = userEvent.setup()
    render(<Harness label="Hotel" options={HOTELS} />)
    await user.click(screen.getByRole('combobox', { name: 'Hotel' }))

    expect(screen.getByRole('group', { name: 'Hunza Valley' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Swat Valley' })).toBeInTheDocument()

    await user.type(screen.getByRole('combobox', { name: 'Search hotel' }), 'resort')
    expect(screen.queryByRole('group', { name: 'Hunza Valley' })).not.toBeInTheDocument()
    expect(within(screen.getByRole('group', { name: 'Swat Valley' })).getAllByRole('option')).toHaveLength(2)
  })

  it('has no search box under 8 options; arrows and the first letter still work (AC-7)', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Harness label="Sort by" options={SORT} initial="departure" onChange={onChange} />)

    await user.click(screen.getByRole('combobox', { name: 'Sort by' }))
    expect(screen.getAllByRole('combobox')).toHaveLength(1)
    expect(screen.getByRole('option', { name: 'Next departure' })).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: 'Price: low to high' })).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('n{Enter}')
    expect(onChange).toHaveBeenCalledWith('departure')

    await user.click(screen.getByRole('combobox', { name: 'Sort by' }))
    await user.keyboard('pp{Enter}')
    expect(onChange).toHaveBeenLastCalledWith('price-desc')
  })

  it('does not open when disabled (AC-8)', async () => {
    const user = userEvent.setup()
    render(<ComboboxField label="Hotel" options={HOTELS} value="" onChange={vi.fn()} disabled />)

    const trigger = screen.getByRole('combobox', { name: 'Hotel' })
    expect(trigger).toBeDisabled()
    await user.click(trigger)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})

describe('ComboboxField accessibility (spec M7-01 AC-7, AC-8, AC-11)', () => {
  it('has no problems axe can find, with an error shown', async () => {
    const { container } = render(
      <ComboboxField
        label="Vehicle"
        placeholder="Choose a vehicle"
        options={SORT}
        value=""
        onChange={vi.fn()}
        required
        error="Choose a vehicle"
      />,
    )

    expect(await axeViolations(container)).toEqual([])
  })
})
