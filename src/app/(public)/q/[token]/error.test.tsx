import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { startErrorReporting } from '@/test/sentry'
import QuoteError from './error'

describe('QuoteError (spec M7-03 AC-2)', () => {
  let reporting: ReturnType<typeof startErrorReporting> | undefined

  afterEach(async () => {
    await reporting?.stop()
    reporting = undefined
  })

  it('shows the message and reports the error once', async () => {
    reporting = startErrorReporting()

    render(<QuoteError error={new Error('Render failed')} retry={vi.fn()} />)

    expect(screen.getByText('We could not load your quotation')).toBeInTheDocument()
    const events = await reporting.sentEvents()
    expect(events).toHaveLength(1)
    expect(events[0].exception?.values?.[0]?.value).toBe('Render failed')
  })
})
