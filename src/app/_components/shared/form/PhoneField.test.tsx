import PhoneField from '@/app/_components/shared/form/PhoneField'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axeViolations } from '@/test/axe'

const pakistan = { value: 'pk', onChange: vi.fn() }

const MOST_USED = [
  'Pakistan +92',
  'UAE +971',
  'Saudi Arabia +966',
  'Qatar +974',
  'Oman +968',
  'UK +44',
  'USA +1',
  'Canada +1',
]

const optionNames = () => screen.getAllByRole('option').map((option) => option.textContent ?? '')

/** Opens the list and enters the search in one go: the list has every country, so each keystroke is slow in jsdom. */
const search = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
  await user.click(screen.getByRole('combobox', { name: 'Country code' }))
  await user.paste(text)
}

describe('PhoneField (spec M1-02 AC-4, M2-13 AC-10, M3-09)', () => {
  it('lists the eight most used codes first, then every other country A to Z (M3-09 AC-1)', async () => {
    const user = userEvent.setup()
    render(<PhoneField label="Phone" country={pakistan} required />)

    const code = screen.getByRole('combobox', { name: 'Country code' })
    expect(code).toHaveTextContent('Pakistan +92')
    await user.click(code)
    expect(screen.getByRole('combobox', { name: 'Search country code' })).toHaveFocus()
    const names = optionNames()
    expect(names.slice(0, 8)).toEqual(MOST_USED)
    const rest = names.slice(8)
    expect(rest.length).toBeGreaterThan(200)
    expect(rest).toContain('Germany +49')
    expect(rest).toContain('Russia +7')
    expect(rest).toEqual([...rest].sort((a, b) => a.localeCompare(b, 'en')))
  })

  it('has no "Other countries" item and no second country code box (M3-09 AC-3)', async () => {
    const user = userEvent.setup()
    render(<PhoneField label="Phone" country={pakistan} />)

    await user.click(screen.getByRole('combobox', { name: 'Country code' }))
    expect(screen.queryByRole('option', { name: 'Other countries' })).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Country code' })).not.toBeInTheDocument()
  })

  it.each(['germ', '+49', '49'])('finds Germany +49 when someone types "%s" (M3-09 AC-2)', async (typed) => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<PhoneField label="Phone" country={{ value: 'pk', onChange }} />)

    await search(user, typed)
    await user.click(screen.getByRole('option', { name: 'Germany +49' }))
    expect(onChange).toHaveBeenCalledWith('de')
  })

  it('says "No matches" when no country fits (M3-09 AC-2)', async () => {
    const user = userEvent.setup()
    render(<PhoneField label="Phone" country={pakistan} />)

    await search(user, 'zzzz')
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(screen.getByText('No matches')).toBeInTheDocument()
  })

  it('links the number input to its label, hint and error', () => {
    render(
      <PhoneField
        label="Phone"
        description="Pakistani or international number. We reply on it."
        error="Enter a phone number, for example 300 1234567"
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

  it('puts the code and the number in one box, marked invalid as a whole with one message (M2-13 AC-10)', () => {
    const error = 'Enter a phone number, for example 300 1234567'
    const { rerender } = render(<PhoneField label="Phone" country={pakistan} />)

    const box = screen.getByRole('group', { name: 'Phone' })
    expect(within(box).getByRole('combobox', { name: 'Country code' })).toBeInTheDocument()
    expect(within(box).getByRole('textbox', { name: 'Phone' })).toBeInTheDocument()
    expect(box).toHaveAttribute('data-invalid', 'false')

    rerender(<PhoneField label="Phone" country={pakistan} error={error} />)
    expect(box).toHaveAttribute('data-invalid', 'true')
    expect(screen.getAllByText(error)).toHaveLength(1)
  })
})

describe('PhoneField accessibility (spec M7-01 AC-7, AC-8, AC-11)', () => {
  it('has no problems axe can find, with an error shown', async () => {
    const { container } = render(
      <PhoneField
        label="Phone"
        description="Pakistani or international number. We reply on it."
        error="Enter a phone number, for example 300 1234567"
        country={pakistan}
        required
        numberProps={{ placeholder: '300 1234567' }}
      />,
    )

    expect(await axeViolations(container)).toEqual([])
  })
})
