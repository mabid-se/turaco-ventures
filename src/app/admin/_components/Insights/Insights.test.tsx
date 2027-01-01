import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { InsightsPeriod } from '@/lib/insights'
import { BILAL_ID, insightsAnswer, insightsHandler, NARAN_TRIP_ID } from '@/test/handlers/insights'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import Insights from './Insights'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()

beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace } as unknown as ReturnType<typeof useRouter>)
  window.history.replaceState(null, '', '/admin')
})
afterEach(() => window.history.replaceState(null, '', '/'))

const QUARTER = { from: '2026-09-01', to: '2026-11-30' }
const quarterAnswer = () =>
  insightsAnswer({
    period: QUARTER,
    byMonth: [
      { month: '2026-09', handled: 41, confirmed: 10, successRate: 24 },
      { month: '2026-10', handled: 47, confirmed: 12, successRate: 26 },
      { month: '2026-11', handled: 48, confirmed: 12, successRate: 25 },
    ],
  })

type Setup = { initial?: InsightsPeriod | null; isTeam?: boolean; answer?: Parameters<typeof insightsHandler>[0] }

function showInsights({ initial = null, isTeam = true, answer }: Setup = {}) {
  const insights = insightsHandler(answer)
  server.use(insights.handler)
  renderWithQuery(<Insights initial={initial} today="2026-11-17" isTeam={isTeam} />)
  return insights
}

const query = (request: Request) => Object.fromEntries(new URL(request.url).searchParams)
const tile = (name: string) =>
  within(screen.getByRole('list', { name: 'Numbers' }))
    .getAllByRole('listitem')
    .find((item) => within(item).queryByText(name))!

describe('Insights, period (spec M4-08 AC-2)', () => {
  it('presses This month and asks without dates', async () => {
    const insights = showInsights()

    expect(await screen.findByRole('list', { name: 'Highlights' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'This month' })).toHaveAttribute('aria-pressed', 'true')
    expect(query(insights.requests[0]!)).toEqual({})
  })

  it('asks again for the last 3 months and keeps it in the address', async () => {
    const insights = showInsights({
      answer: (request) => HttpResponse.json(query(request).from ? quarterAnswer() : insightsAnswer()),
    })
    await screen.findByRole('list', { name: 'Highlights' })

    await userEvent.click(screen.getByRole('button', { name: 'Last 3 months' }))

    await waitFor(() => expect(query(insights.requests.at(-1)!)).toEqual(QUARTER))
    expect(window.location.search).toBe('?from=2026-09-01&to=2026-11-30')
    expect(await screen.findByText(/September 1st to November 30th, 2026/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Last 3 months' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('opens a custom range from the address with the date field', async () => {
    const custom = { from: '2026-11-01', to: '2026-11-15' }
    showInsights({ initial: custom, answer: () => HttpResponse.json(insightsAnswer({ period: custom })) })

    expect(screen.getByRole('button', { name: 'Custom' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Dates' })).toHaveTextContent('November 1st to 15th, 2026')
  })
})

describe('Insights, numbers (spec M4-08 AC-3, AC-4)', () => {
  it('shows the five tiles and the team line', async () => {
    showInsights()

    expect(
      await screen.findByText('The whole team, from the leads received November 1st to 30th, 2026.'),
    ).toBeInTheDocument()
    expect(tile('Leads handled')).toHaveTextContent('48')
    expect(tile('Confirmed')).toHaveTextContent('Out of 48 handled')
    expect(tile('Success rate')).toHaveTextContent('25%')
    expect(tile('Quotations sent')).toHaveTextContent('21')
    expect(tile('Quotations accepted')).toHaveTextContent('Out of 21 sent')
  })

  it('shows a dash for no success rate, and says "Your leads only" to sales', async () => {
    showInsights({
      isTeam: false,
      answer: () =>
        HttpResponse.json(
          insightsAnswer({
            team: { handled: 3, confirmed: 0, successRate: null, quotationsSent: 0, quotationsAccepted: 0 },
          }),
        ),
    })

    expect(await screen.findByText('Your leads only, received November 1st to 30th, 2026.')).toBeInTheDocument()
    expect(tile('Success rate')).toHaveTextContent('-')
    expect(screen.queryByRole('table', { name: 'People' })).not.toBeInTheDocument()
    expect(screen.queryByText('Most confirmed')).not.toBeInTheDocument()
  })

  it('shows the highlights and leaves an empty one out', async () => {
    showInsights({
      answer: () =>
        HttpResponse.json(insightsAnswer({ highlights: { ...insightsAnswer().highlights, topTrip: null } })),
    })

    const highlights = await screen.findByRole('list', { name: 'Highlights' })
    expect(within(highlights).getByText('November 2026, 12 confirmed')).toBeInTheDocument()
    expect(within(highlights).getByText('WhatsApp, 4 confirmed')).toBeInTheDocument()
    expect(within(highlights).getByText('Bilal Ahmed, 5 leads')).toBeInTheDocument()
    expect(within(highlights).queryByText('Top trip')).not.toBeInTheDocument()
  })

  it('shows admins the People table with a Team row', async () => {
    showInsights()

    const table = await screen.findByRole('table', { name: 'People' })
    const bilal = within(table).getByRole('row', { name: /Bilal Ahmed/ })
    expect(bilal).toHaveTextContent('BABilal Ahmed18528%84')
    expect(within(table).getByRole('row', { name: /Team/ })).toHaveTextContent('Team481225%219')
    expect(screen.getByText(/The team total also counts leads not assigned to anyone/)).toBeInTheDocument()
  })
})

describe('Insights, charts and links (spec M4-08 AC-5, AC-6)', () => {
  it('draws a bar per trip, source and city, each a link with its numbers', async () => {
    showInsights()

    const trips = await screen.findByRole('list', { name: 'Leads by trip' })
    const naran = within(trips).getByRole('link', {
      name: 'Naran, Kaghan & Babusar Top: 16 leads, 5 confirmed (31%). Open these leads.',
    })
    expect(naran.getAttribute('href')).toContain(`trip=${NARAN_TRIP_ID}`)
    expect(
      within(trips)
        .getByRole('link', { name: /^Other trips/ })
        .getAttribute('href'),
    ).toContain('tripMode=exclude')
    expect(within(screen.getByRole('list', { name: 'Leads by source' })).getAllByRole('link')).toHaveLength(6)
    expect(
      within(screen.getByRole('list', { name: 'Leads by city' }))
        .getByRole('link', { name: /^Lahore/ })
        .getAttribute('href'),
    ).toContain('cityIs=Lahore')
    expect(screen.getAllByText('Show as a table')).toHaveLength(3)
  })

  it('shows Month by month only for a period of more than one month', async () => {
    showInsights({ initial: QUARTER, answer: () => HttpResponse.json(quarterAnswer()) })

    const months = await screen.findByRole('list', { name: 'Leads by month' })
    expect(
      within(months).getByRole('link', { name: 'September 2026: 41 leads, 10 confirmed (24%). Open these leads.' }),
    ).toHaveAttribute(
      'href',
      '/admin/leads?status=invalid&statusMode=exclude&createdFrom=2026-09-01&createdTo=2026-09-30',
    )
  })

  it('leaves Month by month out for one month', async () => {
    showInsights()
    await screen.findByRole('list', { name: 'Highlights' })

    expect(screen.queryByRole('list', { name: 'Leads by month' })).not.toBeInTheDocument()
  })

  it('opens the leads behind the tiles and a person', async () => {
    showInsights()
    await screen.findByRole('list', { name: 'Highlights' })

    const dates = 'createdFrom=2026-11-01&createdTo=2026-11-30'
    expect(screen.getByRole('link', { name: /Leads handled/ })).toHaveAttribute(
      'href',
      `/admin/leads?status=invalid&statusMode=exclude&${dates}`,
    )
    expect(screen.getByRole('link', { name: /^Confirmed/ })).toHaveAttribute(
      'href',
      `/admin/leads?status=confirmed&${dates}`,
    )
    expect(screen.getByRole('link', { name: /Bilal Ahmed/ }).getAttribute('href')).toContain(`assignee=${BILAL_ID}`)
  })
})

describe('Insights, states (spec M4-08 AC-7, AC-8, Error behavior)', () => {
  it('shows grey shapes, marked busy, while loading', () => {
    showInsights({
      answer: async () => {
        await delay('infinite')
        return HttpResponse.json(insightsAnswer())
      },
    })

    expect(screen.getByRole('region', { name: 'Insights' })).toHaveAttribute('aria-busy', 'true')
  })

  it('says there are no leads in the period when every number is 0', async () => {
    const zero = { handled: 0, confirmed: 0, successRate: null }
    showInsights({
      answer: () => HttpResponse.json(insightsAnswer({ team: { ...zero, quotationsSent: 0, quotationsAccepted: 0 } })),
    })

    expect(await screen.findByText('No leads in this period')).toBeInTheDocument()
    expect(
      screen.getByText('Choose a longer period to see the numbers, or check back once leads come in.'),
    ).toBeInTheDocument()
  })

  it('shows the error with Try again, which asks again', async () => {
    let fail = true
    const insights = showInsights({
      answer: () => (fail ? apiError(500, 'Server error') : HttpResponse.json(insightsAnswer())),
    })

    expect(await screen.findByText('We could not load the insights', {}, { timeout: 5000 })).toBeInTheDocument()
    expect(screen.getByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('list', { name: 'Highlights' })).toBeInTheDocument()
    expect(insights.requests.length).toBeGreaterThan(1)
  })

  it('refuses a custom range over 24 months and keeps the last numbers', async () => {
    const custom = { from: '2026-11-01', to: '2026-11-15' }
    const insights = showInsights({
      initial: custom,
      answer: () => HttpResponse.json(insightsAnswer({ period: custom })),
    })
    await screen.findByRole('list', { name: 'Highlights' })

    await userEvent.click(screen.getByRole('button', { name: 'Dates' }))
    const calendar = await screen.findByRole('dialog', { name: 'Choose the period' })
    const previous = within(calendar).getByRole('button', { name: /Previous month/i })
    for (let step = 0; step < 25; step += 1) await userEvent.click(previous)
    await userEvent.click(within(calendar).getByRole('button', { name: /October 1st, 2024/ }))
    const next = within(calendar).getByRole('button', { name: /Next month/i })
    for (let step = 0; step < 25; step += 1) await userEvent.click(next)
    await userEvent.click(within(calendar).getByRole('button', { name: /November 15th, 2026/ }))

    expect(await screen.findByText('A period can be up to 24 months. Choose a shorter one.')).toBeInTheDocument()
    expect(tile('Leads handled')).toHaveTextContent('48')
    expect(insights.requests).toHaveLength(1)
  })

  it('tells a person whose role changed that it cannot see insights', async () => {
    showInsights({ answer: () => apiError(403, 'You do not have permission to do this') })

    expect(await screen.findByText('Your role cannot see lead insights.')).toBeInTheDocument()
  })

  it('sends a signed-out person to sign in again', async () => {
    showInsights({ answer: () => apiError(401, 'Please sign in to continue') })

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?next=%2Fadmin'))
  })
})
