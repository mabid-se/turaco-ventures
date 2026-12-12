import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { axeViolations } from '@/test/axe'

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

    expect(screen.queryByRole('link', { name: /on Facebook/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Chat with us on WhatsApp/ })).not.toBeInTheDocument()
  })
})

describe('AuthFrame accessibility (spec M7-01 AC-3, AC-4, AC-11)', () => {
  it('starts with a skip link to the main content and puts the logo row in the page header', async () => {
    render(
      <AuthFrame>
        <h1>Sign in</h1>
      </AuthFrame>,
    )

    await userEvent.tab()
    const skip = screen.getByRole('link', { name: 'Skip to content' })
    expect(skip).toHaveFocus()
    expect(skip).toHaveAttribute('href', '#main')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1')
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Turaco Ventures, home' })).toBeInTheDocument()
    expect(within(screen.getByRole('contentinfo')).getByRole('link', { name: 'WhatsApp us' })).toBeInTheDocument()
    expect(within(screen.getByRole('banner')).getByText('Mountains are calling you')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
    expect(screen.getByRole('link', { name: 'Turaco Ventures, home' })).not.toHaveAttribute('aria-label')
  })

  it('has no problems axe can find', async () => {
    const { container } = render(
      <AuthFrame>
        <h1>Sign in</h1>
      </AuthFrame>,
    )

    expect(await axeViolations(container, { page: true })).toEqual([])
  })
})

describe('AuthFrame landmarks (spec M7-01 AC-4)', () => {
  it('keeps the photo panel and its welcome words in a named landmark', () => {
    render(<AuthFrame>content</AuthFrame>)

    expect(
      within(screen.getByRole('complementary', { name: 'Welcome' })).getByText(/Your next trip starts/),
    ).toBeInTheDocument()
  })
})
