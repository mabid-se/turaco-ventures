import FilterChip, { type ChipValue, ClearFilters } from '@/app/_components/shared/FilterChip'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

const SOURCES = [
  { value: 'website', label: 'Website' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'facebook', label: 'Facebook' },
]

const STATUSES = [
  { label: 'Open', options: [{ value: 'new', label: 'New' }] },
  { label: 'Finished', options: [{ value: 'confirmed', label: 'Confirmed' }] },
]

/** The chip as the inbox drives it: controlled, with the label the inbox computes. */
const Harness = ({
  onChange = vi.fn(),
  options = SOURCES,
}: {
  onChange?: (value: ChipValue) => void
  options?: typeof SOURCES | typeof STATUSES
}) => {
  const [value, setValue] = useState<ChipValue>({ values: [], mode: 'include' })
  const label =
    value.values.length === 0 ? 'Source' : `Source: ${value.mode === 'exclude' ? 'not ' : ''}${value.values.join(', ')}`
  return (
    <FilterChip
      name="Source"
      label={label}
      searchLabel="Search sources"
      noMatch="No sources match"
      options={options}
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange(next)
      }}
    />
  )
}

const chip = () => screen.getByRole('button', { name: /^Source/ })

describe('FilterChip (spec M2-05 AC-5)', () => {
  it('is a dashed chip until set, and opens a searchable list', async () => {
    render(<Harness />)

    expect(chip()).toHaveAttribute('data-pick', 'off')
    expect(chip()).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(chip())

    expect(chip()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('combobox', { name: 'Search sources' })).toBeInTheDocument()
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Website',
      'WhatsApp',
      'Facebook',
    ])
  })

  it('picks several values and reads them in the chip', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    await userEvent.click(chip())

    await userEvent.click(screen.getByRole('option', { name: 'Website' }))
    await userEvent.click(screen.getByRole('option', { name: 'WhatsApp' }))

    expect(onChange).toHaveBeenLastCalledWith({ values: ['website', 'whatsapp'], mode: 'include' })
    expect(screen.getByRole('option', { name: 'Website' })).toHaveAttribute('aria-checked', 'true')
    expect(chip()).toHaveAccessibleName('Source: website, whatsapp')
    expect(chip()).toHaveAttribute('data-pick', 'in')
  })

  it('takes a value out again when it is picked twice', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    await userEvent.click(chip())

    await userEvent.click(screen.getByRole('option', { name: 'Website' }))
    await userEvent.click(screen.getByRole('option', { name: 'Website' }))

    expect(onChange).toHaveBeenLastCalledWith({ values: [], mode: 'include' })
  })

  it('switches to Exclude and back, with the pressed state', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    await userEvent.click(chip())
    await userEvent.click(screen.getByRole('option', { name: 'Facebook' }))

    await userEvent.click(screen.getByRole('button', { name: 'Exclude' }))

    expect(onChange).toHaveBeenLastCalledWith({ values: ['facebook'], mode: 'exclude' })
    expect(screen.getByRole('button', { name: 'Exclude' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Include' })).toHaveAttribute('aria-pressed', 'false')
    expect(chip()).toHaveAttribute('data-pick', 'out')
  })

  it('filters by the search and says when nothing matches', async () => {
    render(<Harness />)
    await userEvent.click(chip())

    await userEvent.type(screen.getByRole('combobox', { name: 'Search sources' }), 'whats')
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['WhatsApp'])

    await userEvent.type(screen.getByRole('combobox', { name: 'Search sources' }), 'zzz')
    expect(screen.getByText('No sources match')).toBeInTheDocument()
  })

  it('shows option groups with their headings', async () => {
    render(<Harness options={STATUSES} />)
    await userEvent.click(chip())

    expect(screen.getByRole('group', { name: 'Open' })).toBeInTheDocument()
    expect(
      within(screen.getByRole('group', { name: 'Finished' })).getByRole('option', { name: 'Confirmed' }),
    ).toBeInTheDocument()
  })

  it('clears every value with Clear, and Done closes the list', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    await userEvent.click(chip())
    await userEvent.click(screen.getByRole('option', { name: 'Website' }))

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onChange).toHaveBeenLastCalledWith({ values: [], mode: 'include' })

    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(chip()).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens with motion that reduced motion turns off (spec M2-05 AC-17)', async () => {
    render(<Harness />)
    await userEvent.click(chip())

    const list = screen.getByRole('dialog', { name: 'Source' })
    expect(list).toHaveClass('origin-top', 'motion-reduce:animate-none')
  })
})

describe('ClearFilters (spec M2-05 AC-4, M2-06 AC-3)', () => {
  it('clears the filters on press', async () => {
    const onClear = vi.fn()
    render(<ClearFilters onClear={onClear} />)

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(onClear).toHaveBeenCalledOnce()
  })
})
