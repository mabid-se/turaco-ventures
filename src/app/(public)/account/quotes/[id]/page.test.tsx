import { render, screen, within } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { myQuote, myQuoteHandler } from '@/test/handlers/account'
import { olderQuote } from '@/test/handlers/public-quote'
import { customerUser, meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'

import MyQuoteNotFound from './not-found'
import MyQuotePage, { generateMetadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/account/quotes/QT-2026-0031',
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}))

const NUMBER = 'QT-2026-0031'
const params = (id = NUMBER) => ({ params: Promise.resolve({ id }) })
const signedInCustomer = () => server.use(meHandler(() => HttpResponse.json(customerUser)).handler)

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/account/quotes/[id] (spec M5-02)', () => {
  it('is titled with the quote number', async () => {
    signedInCustomer()
    server.use(myQuoteHandler().handler)

    expect((await generateMetadata(params())).title).toBe('Quotation QT-2026-0031 | Turaco Ventures')
  })

  it('shows the quote in the account frame: title, status, facts and the total (AC-2, AC-4)', async () => {
    signedInCustomer()
    const quote = myQuoteHandler()
    server.use(quote.handler)

    renderWithQuery((await MyQuotePage(params()))!)

    const title = screen.getByRole('heading', { level: 1 })
    expect(title).toHaveTextContent('5-Day Family Trip to Naran and Shogran')
    expect(within(title).getByText('Valid')).toBeInTheDocument()
    expect(screen.getByText('QT-2026-0031 · Trip · issued December 8th, 2026')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All quotes' })).toHaveAttribute('href', '/account/quotes')
    expect(screen.getByRole('navigation', { name: 'Your account' })).toBeInTheDocument()
    const trip = within(screen.getByRole('region', { name: 'Guest details' }))
    expect(trip.getByText('December 24th, 2026')).toBeInTheDocument()
    expect(trip.getByText('Amna Siddiqui')).toBeInTheDocument()
    expect(within(screen.getByRole('complementary', { name: 'Total' })).getByText('PKR 186,500')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(new URL(quote.requests[0]!.url).pathname).toBe(`/api/v1/me/quotes/${NUMBER}`)
    expect(quote.requests[0]!.headers.get('cookie')).toBe(SESSION_COOKIE)
  })

  it.each(['3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f', 'qt-2026-0031'])(
    'sends the address %s on to the one with the quote number (M9-02 AC-3, AC-4)',
    async (address) => {
      signedInCustomer()
      server.use(myQuoteHandler().handler)

      expect(await redirectTarget(MyQuotePage(params(address)))).toBe('/account/quotes/QT-2026-0031')
    },
  )

  it('shows the same content as the share page (M9-10 AC-9)', async () => {
    signedInCustomer()
    server.use(myQuoteHandler().handler)

    renderWithQuery((await MyQuotePage(params()))!)

    expect(screen.getByText(myQuote().welcome)).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Day by day' })).getAllByRole('article')).toHaveLength(2)
    expect(within(screen.getByRole('region', { name: 'Included' })).getAllByRole('listitem')).toHaveLength(2)
    expect(within(screen.getByRole('region', { name: 'Not included' })).getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Team Turaco Ventures')).toBeInTheDocument()
  })

  it('shows an older quotation by its number, with its services under Included (M9-10 AC-10)', async () => {
    signedInCustomer()
    server.use(myQuoteHandler({ ...olderQuote, id: 'older' }).handler)

    renderWithQuery((await MyQuotePage(params('QT-2026-0001')))!)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Quotation QT-2026-0001')
    expect(screen.queryByRole('region', { name: 'Day by day' })).not.toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Included' })).getAllByRole('listitem')).toHaveLength(3)
  })

  it.each([
    ['accepted', 'Accepted', 'You accepted this quotation on December 9th, 2026'],
    ['rejected', 'Declined', 'This quotation was declined on December 9th, 2026'],
    ['expired', 'Expired', 'This quotation expired on December 15th, 2026'],
  ] as const)('explains a %s quote above the content (AC-5)', async (status, badge, line) => {
    signedInCustomer()
    server.use(myQuoteHandler(myQuote({ status, decidedOn: status === 'expired' ? null : '2026-12-09' })).handler)

    renderWithQuery((await MyQuotePage(params()))!)

    expect(within(screen.getByRole('heading', { level: 1 })).getByText(badge)).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(line)
  })

  it('offers the PDF, WhatsApp with the quote number and the call number (AC-6, AC-7)', async () => {
    signedInCustomer()
    server.use(myQuoteHandler().handler)

    renderWithQuery((await MyQuotePage(params()))!)

    const total = within(screen.getByRole('complementary', { name: 'Total' }))
    expect(total.getByRole('button', { name: 'Download PDF' })).toBeEnabled()
    expect(total.getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532?text=Assalam%20o%20Alaikum%2C%20about%20my%20quotation%20QT-2026-0031',
    )
    expect(total.getByRole('link', { name: 'Call +92 330 5978097' })).toHaveAttribute('href', 'tel:+923305978097')
  })

  it.each([404, 400])('shows Quote not found when the API answers %i (AC-10)', async (status) => {
    signedInCustomer()
    server.use(myQuoteHandler(status).handler)

    await expect(MyQuotePage(params('not-mine'))).rejects.toMatchObject({ digest: expect.stringContaining('404') })
  })

  it('the not-found page explains and links back to all quotes (AC-10)', () => {
    render(<MyQuoteNotFound />)

    expect(screen.getByRole('heading', { name: 'Quote not found' })).toBeInTheDocument()
    expect(
      screen.getByText('This quotation is not in your account. It may belong to another account, or the link is old.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All quotes' })).toHaveAttribute('href', '/account/quotes')
  })

  it('sends staff to their profile and asks for no quote', async () => {
    server.use(meHandler(() => HttpResponse.json(staffUser('sales'))).handler)
    const quote = myQuoteHandler()
    server.use(quote.handler)

    expect(await redirectTarget(MyQuotePage(params()))).toBe('/account/profile')
    expect(quote.requests).toHaveLength(0)
  })
})
