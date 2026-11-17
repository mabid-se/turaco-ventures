import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import AuthFrame from './AuthFrame'

describe('AuthFrame (spec M2-01 AC-1)', () => {
  it('frames the page with the logo, the tagline, the card and the help line', () => {
    render(
      <AuthFrame>
        <h1>Sign in</h1>
      </AuthFrame>,
    )

    expect(screen.getByRole('link', { name: 'Turaco Ventures, home' })).toHaveAttribute('href', '/')
    expect(within(screen.getByRole('main')).getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByText(/Your next trip starts/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'WhatsApp us' })).toHaveAttribute('href', 'https://wa.me/923053554532')
    expect(screen.getByRole('button', { name: 'Dark mode' })).toBeInTheDocument()
  })

  it('has no site footer, main navigation or floating WhatsApp button', () => {
    render(<AuthFrame>content</AuthFrame>)

    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Chat with us on WhatsApp/ })).not.toBeInTheDocument()
  })
})
