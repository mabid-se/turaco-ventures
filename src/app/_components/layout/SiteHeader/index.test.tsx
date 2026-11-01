import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { SiteHeader } from '.'

describe('SiteHeader', () => {
  it('shows the home logo link, main nav, Request a quote, theme toggle and Menu button', () => {
    render(<SiteHeader />)

    expect(screen.getByRole('link', { name: 'Turaco Ventures, home' })).toHaveAttribute('href', '/')
    expect(screen.getByText('Mountains are calling you')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Request a quote' })).toHaveAttribute('href', '/request-quote')
    expect(screen.getByRole('button', { name: 'Dark mode' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument()
  })

  it('is solid on routes without a photo hero and carries both logo files', () => {
    render(<SiteHeader />)

    const header = screen.getByRole('banner')
    expect(header).toHaveAttribute('data-overlay', 'false')
    expect(header).toHaveAttribute('data-solid', 'true')
    const sources = within(screen.getByRole('link', { name: 'Turaco Ventures, home' }))
      .getAllByRole('presentation')
      .map((img) => img.getAttribute('src') ?? '')
    expect(sources.some((src) => src.includes('logo.png'))).toBe(true)
    expect(sources.some((src) => src.includes('logo-on-dark.png'))).toBe(true)
  })

  it('opens the mobile menu from the header', async () => {
    render(<SiteHeader />)

    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))

    expect(screen.getByRole('navigation', { name: 'Mobile' })).toBeInTheDocument()
  })
})
