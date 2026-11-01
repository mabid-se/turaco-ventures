import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { TextareaField } from './TextareaField'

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
