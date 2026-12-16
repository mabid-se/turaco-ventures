import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm, useWatch } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'
import { axeViolations } from '@/test/axe'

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
  it('shows "(optional)" in the legend in a muted regular span (spec M1-08 AC-2)', () => {
    render(<ChoiceField legend="Star rating (optional)" options={OPTIONS} inputProps={{ name: 'stars' }} />)

    expect(screen.getByRole('group', { name: 'Star rating (optional)' })).toBeInTheDocument()
    expect(screen.getByText('(optional)')).toHaveClass('font-normal', 'text-muted-foreground')
  })

  it('groups the radios under the legend', () => {
    render(<ChoiceField legend="How should we contact you?" options={OPTIONS} inputProps={{ name: 'contact' }} />)

    const group = screen.getByRole('group', { name: 'How should we contact you?' })
    expect(group.tagName).toBe('FIELDSET')
    expect(screen.getAllByRole('radio').map((radio) => radio.getAttribute('value'))).toEqual(['whatsapp', 'call'])
  })

  it('writes nothing to the console (spec M2-07 Observability: no console output)', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    render(
      <ChoiceField
        legend="Preferred contact"
        options={[{ value: 'call', label: 'Call' }]}
        inputProps={{ name: 'c' }}
      />,
    )

    expect(log).not.toHaveBeenCalled()
    log.mockRestore()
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

  it('stacks the options as a list with visible radios and the legend shown (spec M2-06 AC-6)', () => {
    render(
      <ChoiceField
        legend="Role"
        variant="list"
        options={[
          { value: 'admin', label: 'Admin', line: 'Sees and assigns every lead.' },
          { value: 'sales', label: 'Sales', line: 'Works the leads assigned to them.' },
        ]}
        inputProps={{ name: 'role' }}
      />,
    )

    const group = screen.getByRole('group', { name: 'Role' })
    expect(group).toHaveAttribute('data-variant', 'list')
    expect(screen.getByText('Role')).not.toHaveClass('sr-only')
    expect(screen.getByRole('radio', { name: 'Sales' })).toHaveAccessibleDescription(
      'Works the leads assigned to them.',
    )
    expect(screen.getByRole('radio', { name: 'Sales' })).not.toHaveClass('sr-only')
  })

  it('marks a required choice and shows its error under the options (spec M4-02 AC-2, AC-6)', () => {
    render(
      <ChoiceField
        legend="Source"
        required
        error="Choose where the lead came from"
        options={[
          { value: 'call', label: 'Call' },
          { value: 'walk_in', label: 'Walk-in' },
        ]}
        inputProps={{ name: 'source' }}
      />,
    )

    const group = screen.getByRole('group', { name: 'Source' })
    expect(group).toHaveTextContent('*')
    expect(group).toHaveAccessibleDescription('Choose where the lead came from')
  })
})

describe('ChoiceField accessibility (spec M7-01 AC-7, AC-8, AC-11)', () => {
  it('has no problems axe can find, with an error shown', async () => {
    const { container } = render(
      <ChoiceField
        legend="Source"
        required
        error="Choose where the lead came from"
        options={[
          { value: 'call', label: 'Call' },
          { value: 'walk_in', label: 'Walk-in' },
        ]}
        inputProps={{ name: 'source' }}
      />,
    )

    expect(await axeViolations(container)).toEqual([])
  })
})
