import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import { SelectField } from './SelectField'

// jsdom lacks the pointer-capture and scrolling APIs Radix Select calls.
beforeAll(() => {
  Element.prototype.hasPointerCapture = vi.fn(() => false)
  Element.prototype.releasePointerCapture = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
})

const OPTIONS = [
  { value: 'islamabad', label: 'Islamabad' },
  { value: 'lahore', label: 'Lahore' },
  { value: 'karachi', label: 'Karachi' },
]

describe('SelectField', () => {
  it('selects an option with the keyboard and calls onValueChange', async () => {
    const onValueChange = vi.fn()
    function Harness() {
      const [value, setValue] = useState('')
      return (
        <SelectField
          label="Starting city"
          placeholder="Choose a city"
          options={OPTIONS}
          value={value}
          onValueChange={(next) => {
            setValue(next)
            onValueChange(next)
          }}
        />
      )
    }
    render(<Harness />)

    const trigger = screen.getByRole('combobox', { name: 'Starting city' })
    expect(trigger).toHaveTextContent('Choose a city')
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.click(await screen.findByRole('option', { name: 'Lahore' }))

    expect(onValueChange).toHaveBeenCalledWith('lahore')
    expect(screen.getByRole('combobox', { name: 'Starting city' })).toHaveTextContent('Lahore')
  })

  it('links the error and marks the field invalid and required', () => {
    render(
      <SelectField
        label="Starting city"
        options={OPTIONS}
        value=""
        onValueChange={vi.fn()}
        error="Choose a starting city."
        required
      />,
    )

    const trigger = screen.getByRole('combobox', { name: 'Starting city' })
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAttribute('aria-required', 'true')
    expect(trigger).toHaveAccessibleDescription('Choose a starting city.')
  })
})
