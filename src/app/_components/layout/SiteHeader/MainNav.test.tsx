import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { MainNav } from './MainNav'

function navLinks() {
  return within(screen.getByRole('navigation', { name: 'Main' })).getAllByRole('link')
}

describe('MainNav', () => {
  it('lists six links in order and sets aria-current on the current one', () => {
    render(<MainNav currentPath="/trips/naran-kaghan" />)

    expect(navLinks().map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Destinations', '/destinations'],
      ['Trips', '/trips'],
      ['Hotels', '/hotels'],
      ['Transport', '/transport'],
      ['About', '/about'],
      ['Contact', '/contact'],
    ])
    expect(screen.getByRole('link', { name: 'Trips' })).toHaveAttribute('aria-current', 'page')
    expect(navLinks().filter((link) => link.hasAttribute('aria-current'))).toHaveLength(1)
  })

  it('marks no link on the home page', () => {
    render(<MainNav currentPath="/" />)

    expect(navLinks().filter((link) => link.hasAttribute('aria-current'))).toHaveLength(0)
  })
})
