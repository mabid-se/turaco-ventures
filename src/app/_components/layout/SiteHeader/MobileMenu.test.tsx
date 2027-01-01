import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, onTestFinished } from 'vitest'

import { InsideApp, loadsFresh } from '@/test/loads-fresh'
import MobileMenu from './MobileMenu'

// The header holds the open state; the test holds it the same way.
const Harness = ({ signInLink = null }: { signInLink?: string | null }) => {
  const [isOpen, setIsOpen] = useState(false)
  return <MobileMenu currentPath="/hotels" isOpen={isOpen} onOpenChange={setIsOpen} signInLink={signInLink} />
}

function mobileNav() {
  return within(screen.getByRole('navigation', { name: 'Mobile' }))
}

describe('MobileMenu', () => {
  it('opens with aria-expanded and lists the links, quote and WhatsApp actions', async () => {
    render(<Harness />)
    const menuButton = screen.getByRole('button', { name: 'Menu' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(menuButton)

    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    const labels = mobileNav()
      .getAllByRole('link')
      .slice(0, 6)
      .map((link) => link.textContent)
    expect(labels).toEqual(['Destinations', 'Trips', 'Hotels', 'Transport', 'About', 'Contact'])
    expect(mobileNav().getByRole('link', { name: 'Hotels' })).toHaveAttribute('aria-current', 'page')
    expect(mobileNav().getByRole('link', { name: 'Request a quote' })).toHaveAttribute('href', '/request-quote')
    expect(mobileNav().getByRole('link', { name: 'WhatsApp +92 305 3554532' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
  })

  it('closes on Escape and returns focus to Menu', async () => {
    render(<Harness />)
    const menuButton = screen.getByRole('button', { name: 'Menu' })
    await userEvent.click(menuButton)
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(menuButton).toHaveFocus()
  })

  it('works as a disclosure like the mockup: the Menu button toggles it and there is no second close button', async () => {
    render(<Harness />)
    const menuButton = screen.getByRole('button', { name: 'Menu' })

    await userEvent.click(menuButton)
    expect(within(screen.getByRole('dialog')).queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()

    await userEvent.click(menuButton)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes when a link is chosen', async () => {
    // jsdom cannot navigate; stop the link's default action after React has handled the click.
    const preventNavigation = (event: MouseEvent) => event.preventDefault()
    document.addEventListener('click', preventNavigation)
    onTestFinished(() => document.removeEventListener('click', preventNavigation))
    render(<Harness />)
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))

    await userEvent.click(mobileNav().getByRole('link', { name: 'Trips' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  // Spec M2-01 AC-9.
  it('opens Sign in as a fresh page (spec M9-08 AC-4)', async () => {
    render(<Harness signInLink="/login?next=%2Fhotels" />, { wrapper: InsideApp })
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))

    expect(loadsFresh(mobileNav().getByRole('link', { name: 'Sign in' }))).toBe(true)
  })

  it('lists Sign in only when the header passes its link', async () => {
    const { unmount } = render(<Harness signInLink="/login?next=%2Fhotels" />)
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    expect(mobileNav().getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login?next=%2Fhotels')
    unmount()

    render(<Harness />)
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    expect(mobileNav().queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
  })
})
