import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { startErrorReporting } from '@/test/sentry'
import GlobalError from './global-error'

// next/font only works inside the Next compiler (as in layout.test.tsx).
vi.mock('next/font/google', () => ({
  Barlow: () => ({ variable: 'font-barlow' }),
  Fraunces: () => ({ variable: 'font-fraunces' }),
}))

describe('root fallback page (spec M7-04 AC-5)', () => {
  let reporting: ReturnType<typeof startErrorReporting> | undefined

  beforeEach(() => {
    // The page draws its own <html> and <body>; in a test they sit inside a <div>, which React warns about.
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(async () => {
    await reporting?.stop()
    reporting = undefined
  })

  it('shows the AC-4 message without the site header, and tries again', async () => {
    const retry = vi.fn()
    render(<GlobalError error={new Error('layout broke')} retry={retry} />)

    expect(screen.getByRole('heading', { level: 1, name: 'Something went wrong on our side' })).toBeInTheDocument()
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    expect(document.title).toBe('Something went wrong | Turaco Ventures')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledTimes(1)
  })

  it('reports the error once (spec M7-03 AC-2)', async () => {
    reporting = startErrorReporting()
    const error = new Error('Layout crashed')

    const { rerender } = render(<GlobalError error={error} retry={vi.fn()} />)
    rerender(<GlobalError error={error} retry={vi.fn()} />)

    const events = await reporting.sentEvents()
    expect(events).toHaveLength(1)
    expect(events[0].exception?.values?.[0]?.value).toBe('Layout crashed')
  })
})
