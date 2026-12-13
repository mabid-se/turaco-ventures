import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import TextareaField from './TextareaField'
import { axeViolations } from '@/test/axe'

describe('TextareaField', () => {
  it('links label and error and forwards the ref', () => {
    const ref = createRef<HTMLTextAreaElement>()
    render(<TextareaField ref={ref} label="Notes" error="Keep it under 500 characters." />)

    const textarea = screen.getByRole('textbox', { name: 'Notes' })
    expect(ref.current).toBe(textarea)
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    expect(textarea).toHaveAccessibleDescription('Keep it under 500 characters.')
  })
})

describe('TextareaField accessibility (spec M7-01 AC-7, AC-8, AC-11)', () => {
  it('has no problems axe can find, with an error shown', async () => {
    const { container } = render(<TextareaField label="Notes" error="Keep it under 500 characters." />)

    expect(await axeViolations(container)).toEqual([])
  })
})
