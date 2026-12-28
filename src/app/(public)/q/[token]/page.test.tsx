import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { asNewApi, publicQuote, publicQuoteHandler, SHARE_TOKEN } from '@/test/handlers/public-quote'
import { server } from '@/test/msw/server'

import QuoteError from './error'
import QuoteLoading from './loading'
import QuoteNotFound from './not-found'
import QuotePage, { dynamic, generateMetadata } from './page'

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
})

const params = (token = SHARE_TOKEN) => ({ params: Promise.resolve({ token }) })

describe('Public quote page (spec M4-06)', () => {
  it('AC-8 is drawn on every visit, never from a cache', async () => {
    expect(dynamic).toBe('force-dynamic')

    let calls = 0
    server.use(publicQuoteHandler(undefined, () => (calls += 1)))
    render(await QuotePage(params()))
    render(await QuotePage(params()))

    expect(calls).toBe(2)
  })

  it('AC-1 shows the quote the link opens', async () => {
    server.use(publicQuoteHandler())

    render(await QuotePage(params()))

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('QT-2026-0014')
  })

  it('M9-10 AC-4 keeps the service prices, subtotal and discount out of the HTML', async () => {
    server.use(publicQuoteHandler())

    const { container } = render(await QuotePage(params()))

    expect(container.innerHTML).toContain('186,500')
    expect(container.innerHTML).not.toMatch(/45,?000|90,?000|30,?000|28,?000|\b7,?000|189,?500|\b3,?000/)
  })

  it('M9-10 AC-5 shows the same content when the API sends no service price', async () => {
    server.use(publicQuoteHandler())
    const today = render(await QuotePage(params())).container.textContent
    server.use(publicQuoteHandler(asNewApi(publicQuote)))

    const { container } = render(await QuotePage(params()))

    expect(container).toHaveTextContent('PKR 186,500')
    expect(container.textContent).toBe(today)
    expect(container).not.toHaveTextContent('NaN')
  })

  it('AC-9 is noindex and titled with the quote number', async () => {
    server.use(publicQuoteHandler())

    const metadata = await generateMetadata(params())

    expect(metadata.title).toBe('Quotation QT-2026-0014 | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('AC-9 a missing quote is still noindex, with a plain title', async () => {
    server.use(publicQuoteHandler(404))

    const metadata = await generateMetadata(params())

    expect(metadata.title).toBe('Quotation | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('AC-5 a wrong, replaced or archived link calls notFound', async () => {
    server.use(publicQuoteHandler(404))

    await expect(QuotePage(params('not-a-token'))).rejects.toMatchObject({ digest: expect.stringContaining('404') })
  })

  it('AC-5 the not-found page offers WhatsApp and the home page', () => {
    render(<QuoteNotFound />)

    expect(screen.getByRole('heading', { level: 1, name: 'Quote not found' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'This link may be old or mistyped, or a newer link replaced it. Message us and we will send you the right one.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Ask on WhatsApp' })).toBeInTheDocument()
  })

  it('AC-6 too many requests shows the wait message and loads the same page again', async () => {
    server.use(publicQuoteHandler(429))

    render(await QuotePage(params()))

    expect(screen.getByRole('heading', { level: 1, name: 'Too many requests' })).toBeInTheDocument()
    expect(screen.getByText('Please wait a minute, then load the page again.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Load again' })).toHaveAttribute('href', `/q/${SHARE_TOKEN}`)
  })

  it('AC-7 a server failure is thrown to the error page', async () => {
    server.use(publicQuoteHandler(500))

    await expect(QuotePage(params())).rejects.toMatchObject({ status: 500 })
  })

  it('AC-7 the error page says what happened and tries again', async () => {
    const retry = vi.fn()
    render(<QuoteError error={new Error('Server error')} retry={retry} />)

    expect(screen.getByRole('heading', { level: 1, name: 'We could not load your quotation' })).toBeInTheDocument()
    expect(screen.getByText('Check your connection and try again.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledTimes(1)
  })

  it('shows grey shapes while the quote loads', () => {
    render(<QuoteLoading />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading your quotation')
  })
})
