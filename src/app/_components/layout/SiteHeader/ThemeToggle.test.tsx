import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from 'next-themes'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ThemeToggle } from './ThemeToggle'

// jsdom has no matchMedia; next-themes reads it for the system theme. This stub reports a light system theme.
beforeEach(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
  document.documentElement.className = ''
})

function showToggle() {
  render(
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <ThemeToggle />
    </ThemeProvider>,
  )
  return screen.getByRole('button', { name: 'Dark mode' })
}

describe('ThemeToggle', () => {
  it('toggles dark mode with aria-pressed and remembers the choice', async () => {
    const button = showToggle()
    expect(button).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(button)
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'true'))
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('dark')

    await userEvent.click(button)
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'false'))
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('starts from the saved choice', async () => {
    localStorage.setItem('theme', 'dark')
    const button = showToggle()

    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'true'))
  })
})
