import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import AboutHero from './AboutHero'

describe('AboutHero (spec M1-02 AC-1)', () => {
  it('shows the hero with breadcrumb and h1', () => {
    render(<AboutHero />)

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumb).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(within(breadcrumb).getByText('About')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('About Turaco Ventures')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Mountains are calling you. We plan the way there.' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/A domestic tour company from Islamabad\./)).toBeInTheDocument()
  })
})
