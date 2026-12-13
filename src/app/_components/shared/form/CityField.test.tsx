import CityField from '@/app/_components/shared/form/CityField'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'
import { axeViolations } from '@/test/axe'

/** The field as a form uses it: "Which city?" shows only for "Other city". */
const Harness = () => {
  const { register, control } = useForm({ defaultValues: { pickup: 'Islamabad', otherCity: '' } })
  const pickup = useWatch({ control, name: 'pickup' })
  const otherCity = pickup === 'other' ? { inputProps: register('otherCity') } : undefined
  return (
    <Controller
      control={control}
      name="pickup"
      render={({ field }) => (
        <CityField label="Pickup city" value={field.value} onChange={field.onChange} otherCity={otherCity} />
      )}
    />
  )
}

describe('CityField (spec M1-06 Decision Q5, M2-13)', () => {
  it('can drop the hint, for a city that is not a trip start (spec M2-07 profile "City")', () => {
    render(<CityField label="City" value="Lahore" onChange={() => {}} description={null} />)

    expect(screen.getByRole('combobox', { name: 'City' })).not.toHaveAccessibleDescription()
  })

  it('lists the shared cities, Karachi included, then Other city, with the hint', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    const city = screen.getByRole('combobox', { name: 'Pickup city' })
    expect(city).toHaveTextContent('Islamabad')
    expect(city).toHaveAccessibleDescription('We can start from any city in Pakistan.')
    expect(screen.queryByRole('textbox', { name: 'Which city?' })).not.toBeInTheDocument()

    await user.click(city)
    expect(screen.getByRole('combobox', { name: 'Search pickup city' })).toHaveFocus()
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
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
  })

  it('asks "Which city?" for Other city', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(screen.getByRole('combobox', { name: 'Pickup city' }))
    await user.click(screen.getByRole('option', { name: 'Other city' }))

    const input = screen.getByRole('textbox', { name: 'Which city?' })
    await user.type(input, 'Sukkur')
    expect(input).toHaveValue('Sukkur')
  })

  it('shows the errors of the dropdown and of the typed city', () => {
    render(
      <CityField
        label="Starting from"
        error="Use at most 120 characters"
        value="other"
        onChange={vi.fn()}
        otherCity={{ error: 'Enter your city', inputProps: { name: 'otherCity' } }}
      />,
    )

    expect(screen.getByRole('combobox', { name: 'Starting from' })).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('textbox', { name: 'Which city?' })).toHaveAccessibleDescription('Enter your city')
  })
})

describe('CityField accessibility (spec M7-01 AC-7, AC-8, AC-11)', () => {
  it('has no problems axe can find, with an error shown', async () => {
    const { container } = render(
      <CityField
        label="Starting from"
        error="Use at most 120 characters"
        value="other"
        onChange={vi.fn()}
        otherCity={{ error: 'Enter your city', inputProps: { name: 'otherCity' } }}
      />,
    )

    expect(await axeViolations(container)).toEqual([])
  })
})
