import PhoneField from '@/app/_components/shared/form/PhoneField'
import { PHONE_COUNTRY_CODES } from '@/lib/constants'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

const pakistan = { value: 'pk', onChange: vi.fn() }

describe('PhoneField (spec M1-02 AC-4, M2-13 AC-10)', () => {
  it('lists the country codes with Pakistan first, in a searchable dropdown', async () => {
    const user = userEvent.setup()
    render(<PhoneField label="Phone" options={PHONE_COUNTRY_CODES} country={pakistan} required />)

    const code = screen.getByRole('combobox', { name: 'Country code' })
    expect(code).toHaveTextContent('Pakistan +92')
    await user.click(code)
    expect(screen.getByRole('combobox', { name: 'Search country code' })).toHaveFocus()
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
        country={pakistan}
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

  it('puts the code and the number in one box, marked invalid as a whole with one message (AC-10)', () => {
    const error = 'Enter a phone number, for example 300 1234567'
    const { rerender } = render(<PhoneField label="Phone" options={PHONE_COUNTRY_CODES} country={pakistan} />)

    const box = screen.getByRole('group', { name: 'Phone' })
    expect(within(box).getByRole('combobox', { name: 'Country code' })).toBeInTheDocument()
    expect(within(box).getByRole('textbox', { name: 'Phone' })).toBeInTheDocument()
    expect(box).toHaveAttribute('data-invalid', 'false')

    rerender(<PhoneField label="Phone" options={PHONE_COUNTRY_CODES} country={pakistan} error={error} />)
    expect(box).toHaveAttribute('data-invalid', 'true')
    expect(screen.getAllByText(error)).toHaveLength(1)
  })

  it('shows the code input for Other countries', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { rerender } = render(
      <PhoneField label="Phone" options={PHONE_COUNTRY_CODES} country={{ value: 'pk', onChange }} />,
    )
    expect(screen.queryByRole('textbox', { name: 'Country code' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'Country code' }))
    await user.click(screen.getByRole('option', { name: 'Other countries' }))
    expect(onChange).toHaveBeenCalledWith('other')

    rerender(
      <PhoneField
        label="Phone"
        options={PHONE_COUNTRY_CODES}
        country={{ value: 'other', onChange }}
        otherCode={{ error: 'Enter a country code, for example +49' }}
      />,
    )
    const code = screen.getByRole('textbox', { name: 'Country code' })
    expect(code).toHaveAttribute('placeholder', '+49')
    expect(code).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Enter a country code, for example +49')).toBeInTheDocument()
  })
})
