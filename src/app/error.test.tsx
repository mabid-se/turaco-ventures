import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { WHATSAPP_LINK } from '@/lib/constants'
import { startErrorReporting } from '@/test/sentry'
import AppError from './error'

describe('app error page (spec M7-04 AC-4; M2-03 Error behavior)', () => {
  let reporting: ReturnType<typeof startErrorReporting> | undefined

  afterEach(async () => {
    await reporting?.stop()
    reporting = undefined
  })

  it('says something went wrong, tries again, and offers Home and WhatsApp', async () => {
    const retry = vi.fn()
    render(<AppError error={new Error('down')} retry={retry} />)

    expect(screen.getByRole('heading', { level: 1, name: 'Something went wrong on our side' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'It is not you. Please try again; if it keeps happening, message us on WhatsApp and we will help.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Turaco Ventures, home' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'WhatsApp us' })).toHaveAttribute('href', WHATSAPP_LINK)
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledTimes(1)
  })

  it('reports the error it shows, once (spec M7-03 AC-2)', async () => {
    reporting = startErrorReporting()
    const error = new Error('Page crashed')

    const { rerender } = render(<AppError error={error} retry={vi.fn()} />)
    rerender(<AppError error={error} retry={vi.fn()} />)

    const events = await reporting.sentEvents()
    expect(events).toHaveLength(1)
    expect(events[0].exception?.values?.[0]?.value).toBe('Page crashed')
  })
})
