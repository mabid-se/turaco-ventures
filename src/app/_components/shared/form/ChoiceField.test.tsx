import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm, useWatch } from 'react-hook-form'
import { describe, expect, it } from 'vitest'

const OPTIONS = [
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'call', label: 'Call' },
]

const Harness = () => {
  const { register, control } = useForm({ defaultValues: { preferredContact: 'whatsapp' } })
  const preferredContact = useWatch({ control, name: 'preferredContact' })
  return (
    <>
      <ChoiceField legend="How should we contact you?" options={OPTIONS} inputProps={register('preferredContact')} />
      <output>{preferredContact}</output>
    </>
  )
}

describe('ChoiceField (spec M1-02 AC-4)', () => {
  it('groups the radios under the legend', () => {
    render(<ChoiceField legend="How should we contact you?" options={OPTIONS} inputProps={{ name: 'contact' }} />)

    const group = screen.getByRole('group', { name: 'How should we contact you?' })
    expect(group.tagName).toBe('FIELDSET')
    expect(screen.getAllByRole('radio').map((radio) => radio.getAttribute('value'))).toEqual(['whatsapp', 'call'])
  })

  it('checks WhatsApp by default and works with register()', async () => {
    render(<Harness />)

    expect(screen.getByRole('radio', { name: 'WhatsApp' })).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: 'Call' }))

    expect(screen.getByRole('radio', { name: 'Call' })).toBeChecked()
    expect(screen.getByRole('status')).toHaveTextContent('call')
  })

  it('shows each option as a card with a second line (spec M1-06 AC-3)', () => {
    render(
      <ChoiceField
        legend="What do you need?"
        variant="card"
        options={[
          { value: 'trip', label: 'A trip', line: 'Group or custom trip' },
          { value: 'hotel', label: 'A hotel', line: 'Rooms only' },
        ]}
        inputProps={{ name: 'need' }}
      />,
    )

    expect(screen.getByRole('radio', { name: 'A trip' })).toHaveAccessibleDescription('Group or custom trip')
    expect(screen.getByRole('radio', { name: 'A hotel' })).toHaveAccessibleDescription('Rooms only')
    expect(screen.getByRole('group', { name: 'What do you need?' })).toHaveAttribute('data-variant', 'card')
  })
})
