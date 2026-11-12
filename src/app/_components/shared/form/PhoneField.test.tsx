import PhoneField from '@/app/_components/shared/form/PhoneField'
import { PHONE_COUNTRY_CODES } from '@/lib/constants'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

describe('PhoneField (spec M1-02 AC-4)', () => {
  it('lists the country codes with Pakistan first', () => {
    render(<PhoneField label="Phone" options={PHONE_COUNTRY_CODES} required />)

    const select = screen.getByRole('combobox', { name: 'Country code' })
    expect(select).toHaveValue('pk')
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Pakistan +92',
      'UAE +971',
      'Saudi Arabia +966',
      'Qatar +974',
      'Oman +968',
      'UK +44',
      'USA +1',
      'Canada +1',
      'Other countries',
    ])
  })

  it('links the number input to its label, hint and error', () => {
    render(
      <PhoneField
        label="Phone"
        description="Pakistani or international number. We reply on it."
        error="Enter a phone number, for example 300 1234567"
        options={PHONE_COUNTRY_CODES}
        required
        numberProps={{ placeholder: '300 1234567' }}
      />,
    )

    const input = screen.getByRole('textbox', { name: 'Phone' })
    expect(input).toHaveAttribute('type', 'tel')
    expect(input).toHaveAttribute('autocomplete', 'tel-national')
    expect(input).toHaveAttribute('placeholder', '300 1234567')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription(
      'Pakistani or international number. We reply on it. Enter a phone number, for example 300 1234567',
    )
  })

  it('shows the code input for Other countries', async () => {
    const onChange = vi.fn()
    const { rerender } = render(<PhoneField label="Phone" options={PHONE_COUNTRY_CODES} countryProps={{ onChange }} />)
    expect(screen.queryByRole('textbox', { name: 'Country code' })).not.toBeInTheDocument()

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Country code' }), 'Other countries')
    expect(onChange).toHaveBeenCalled()

    rerender(
      <PhoneField
        label="Phone"
        options={PHONE_COUNTRY_CODES}
        countryProps={{ onChange }}
        otherCode={{ error: 'Enter a country code, for example +49' }}
      />,
    )
    const code = screen.getByRole('textbox', { name: 'Country code' })
    expect(code).toHaveAttribute('placeholder', '+49')
    expect(code).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Enter a country code, for example +49')).toBeInTheDocument()
  })
})
