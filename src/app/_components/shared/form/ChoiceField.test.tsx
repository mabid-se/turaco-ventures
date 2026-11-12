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
})
