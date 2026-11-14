import NativeSelectField from '@/app/_components/shared/form/NativeSelectField'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

const OPTIONS = [
  { value: '', label: 'Let us choose' },
  {
    label: 'Hunza Valley',
    options: [
      { value: 'apricot', label: 'Apricot Garden Hotel' },
      { value: 'attabad', label: 'Attabad Lakeside Huts' },
    ],
  },
  { label: 'Swat Valley', options: [{ value: 'kalam', label: 'Kalam Valley Cottages' }] },
]

describe('NativeSelectField (spec M1-05 AC-8, M1-06 AC-3, AC-5)', () => {
  it('is a native select named by its label, with plain options and option groups', () => {
    render(<NativeSelectField label="Hotel" options={OPTIONS} selectProps={{ name: 'hotel' }} />)

    const select = screen.getByRole('combobox', { name: 'Hotel' })
    expect(select.tagName).toBe('SELECT')
    expect(
      within(select)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Let us choose', 'Apricot Garden Hotel', 'Attabad Lakeside Huts', 'Kalam Valley Cottages'])
    expect(within(select).getByRole('group', { name: 'Hunza Valley' })).toBeInTheDocument()
    expect(within(select).getByRole('group', { name: 'Swat Valley' })).toBeInTheDocument()
  })

  it('shows the hint, the required mark and the error, and marks the select invalid', () => {
    render(
      <NativeSelectField
        label="Destination"
        description="This trip leaves on fixed dates."
        required
        error="Choose a destination"
        options={[{ value: '', label: 'Choose a destination' }]}
        selectProps={{ name: 'destination' }}
      />,
    )

    const select = screen.getByRole('combobox', { name: /Destination/ })
    expect(select).toHaveAttribute('aria-invalid', 'true')
    expect(select).toHaveAttribute('aria-required', 'true')
    expect(select).toHaveAccessibleDescription('This trip leaves on fixed dates. Choose a destination')
  })

  it('passes the select props through, so register() and disabled work', async () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <NativeSelectField label="Hotel" options={OPTIONS} selectProps={{ name: 'hotel', onChange }} />,
    )

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Hotel' }), 'kalam')
    expect(onChange).toHaveBeenCalledOnce()
    expect(screen.getByRole('combobox', { name: 'Hotel' })).toHaveValue('kalam')

    rerender(<NativeSelectField label="Hotel" options={OPTIONS} selectProps={{ name: 'hotel', disabled: true }} />)
    expect(screen.getByRole('combobox', { name: 'Hotel' })).toBeDisabled()
  })
})
