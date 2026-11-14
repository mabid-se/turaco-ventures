import CityField from '@/app/_components/shared/form/CityField'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm, useWatch } from 'react-hook-form'
import { describe, expect, it } from 'vitest'

/** The field as a form uses it: "Which city?" shows only for "Other city". */
const Harness = () => {
  const { register, control } = useForm({ defaultValues: { pickup: 'Islamabad', otherCity: '' } })
  const pickup = useWatch({ control, name: 'pickup' })
  const otherCity = pickup === 'other' ? { inputProps: register('otherCity') } : undefined
  return <CityField label="Pickup city" selectProps={register('pickup')} otherCity={otherCity} />
}

describe('CityField (spec M1-06 Decision Q5)', () => {
  it('lists the shared cities, Karachi included, then Other city, with the hint', () => {
    render(<Harness />)

    const select = screen.getByRole('combobox', { name: 'Pickup city' })
    expect(
      within(select)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual([
      'Islamabad',
      'Rawalpindi',
      'Lahore',
      'Karachi',
      'Peshawar',
      'Faisalabad',
      'Multan',
      'Quetta',
      'Other city',
    ])
    expect(select).toHaveValue('Islamabad')
    expect(select).toHaveAccessibleDescription('We can start from any city in Pakistan.')
    expect(screen.queryByRole('textbox', { name: 'Which city?' })).not.toBeInTheDocument()
  })

  it('asks "Which city?" for Other city', async () => {
    render(<Harness />)

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Pickup city' }), 'Other city')

    const input = screen.getByRole('textbox', { name: 'Which city?' })
    await userEvent.type(input, 'Sukkur')
    expect(input).toHaveValue('Sukkur')
  })

  it('shows the errors of the select and of the typed city', () => {
    render(
      <CityField
        label="Starting from"
        error="Use at most 120 characters"
        selectProps={{ name: 'startCity', defaultValue: 'other' }}
        otherCity={{ error: 'Enter your city', inputProps: { name: 'otherCity' } }}
      />,
    )

    expect(screen.getByRole('combobox', { name: 'Starting from' })).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('textbox', { name: 'Which city?' })).toHaveAccessibleDescription('Enter your city')
  })
})
