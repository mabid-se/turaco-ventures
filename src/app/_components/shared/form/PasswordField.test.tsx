import PasswordField from '@/app/_components/shared/form/PasswordField'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axeViolations } from '@/test/axe'

describe('PasswordField (spec M2-01 AC-10)', () => {
  it('flips aria-pressed, the label and the input type', async () => {
    const user = userEvent.setup()
    render(<PasswordField label="Password" required autoComplete="current-password" />)

    const input = screen.getByLabelText(/^Password/)
    expect(input).toHaveAttribute('type', 'password')
    const toggle = screen.getByRole('button', { name: 'Show password' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(toggle).toHaveAttribute('aria-controls', input.id)

    await user.click(toggle)
    expect(input).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Hide password' })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(input).toHaveAttribute('type', 'password')
  })

  it('ties the error and the hint to the field', () => {
    render(<PasswordField label="Password" description="At least 8 characters." error="Use at least 8 characters" />)

    const input = screen.getByLabelText('Password')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('At least 8 characters. Use at least 8 characters')
  })

  it('shows a link beside the label', () => {
    render(<PasswordField label="Password" labelAside={<a href="/forgot-password">Forgot password?</a>} />)

    expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '/forgot-password')
  })
})

describe('PasswordField accessibility (spec M7-01 AC-7, AC-8, AC-11)', () => {
  it('has no problems axe can find, with an error shown', async () => {
    const { container } = render(
      <PasswordField label="Password" description="At least 8 characters." error="Use at least 8 characters" />,
    )

    expect(await axeViolations(container)).toEqual([])
  })
})
