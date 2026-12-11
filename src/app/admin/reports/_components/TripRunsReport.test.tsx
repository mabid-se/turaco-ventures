import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { emptyReport, reportRows, tripRunsReport, tripRunsReportHandler } from '@/test/handlers/reports'
import { apiFailure, RUN_ID } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import TripRunsReport from './TripRunsReport'

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type Answer = (request: Request) => Response | Promise<Response>

const DECEMBER = { from: '2026-12-01', to: '2026-12-31' }

function showReport(answer?: Answer, initial = DECEMBER) {
  const report = tripRunsReportHandler(answer)
  server.use(report.handler)
  renderWithQuery(<TripRunsReport initial={initial} today="2026-12-11" />)
  return { report }
}

const answerWith = (report: ReturnType<typeof tripRunsReport>) => () => HttpResponse.json(report)
const queryOf = (request: Request) => Object.fromEntries(new URL(request.url).searchParams)
/** The summary card: the first region of that name (the table's section is also "Trip runs"). */
const card = (name: string) => within(screen.getAllByRole('region', { name })[0]!)
const table = () => screen.findByRole('table', { name: 'Trip runs that start in December 2026, with a total line' })

afterEach(() => window.history.replaceState(null, '', '/'))

describe('TripRunsReport, the range (spec M6-06 AC-2)', () => {
  it('asks for the range it opens with and names it', async () => {
    const { report } = showReport()

    await table()
    expect(queryOf(report.requests[0]!)).toEqual(DECEMBER)
    expect(screen.getByRole('button', { name: /December 1st to 31st, 2026/ })).toBeInTheDocument()
  })

  it('asks again for a preset and keeps it in the URL', async () => {
    const { report } = showReport()
    await table()

    await userEvent.click(screen.getByRole('button', { name: /December 1st to 31st, 2026/ }))
    await userEvent.click(await screen.findByRole('button', { name: 'Last month' }))

    await waitFor(() => expect(report.requests).toHaveLength(2))
    expect(queryOf(report.requests[1]!)).toEqual({ from: '2026-11-01', to: '2026-11-30' })
    expect(window.location.search).toBe('?from=2026-11-01&to=2026-11-30')
  })

  it('shows the loading report while it waits', () => {
    showReport(() => new Promise(() => {}))

    expect(screen.getByRole('region', { name: 'Loading the report' })).toHaveAttribute('aria-busy', 'true')
  })
})

describe('TripRunsReport, the figures (spec M6-06 AC-3, AC-4)', () => {
  it('shows the runs, received, spent and profit of the range', async () => {
    showReport()
    await table()

    expect(card('Trip runs').getByText('4')).toBeInTheDocument()
    expect(card('Trip runs').getByText('Starting in December 2026')).toBeInTheDocument()
    expect(card('Received').getByText('PKR 710,000')).toBeInTheDocument()
    expect(card('Received').getByText('Every payment on these runs')).toBeInTheDocument()
    expect(card('Spent').getByText('PKR 530,750')).toBeInTheDocument()
    expect(card('Spent').getByText('Every expense on these runs')).toBeInTheDocument()
    expect(card('Profit').getByText('PKR 179,250')).toBeInTheDocument()
    expect(card('Profit').getByText('Received minus spent')).toBeInTheDocument()
  })

  it('shows a loss with a minus', async () => {
    const report = tripRunsReport()
    showReport(answerWith({ ...report, totals: { ...report.totals, profit: -25000 } }))
    await table()

    expect(card('Profit').getByText('- PKR 25,000')).toBeInTheDocument()
  })

  it('shows the figures against the quotations, counting the runs that have one (Q1 A)', async () => {
    showReport()
    const quotations = within(await screen.findByRole('region', { name: 'Against the quotations' }))

    expect(quotations.getByText('Only the 2 runs with a quotation')).toBeInTheDocument()
    expect(quotations.getByText('PKR 582,000')).toBeInTheDocument()
    expect(quotations.getByText('PKR 252,000')).toBeInTheDocument()
    expect(quotations.getByText('PKR 367,650')).toBeInTheDocument()
  })

  it('hides the quotation part when no run has a quotation (Q1 A)', async () => {
    const scratch = reportRows.map((row) => ({ ...row, expected: null, balanceDue: null, expectedProfit: null }))
    showReport(answerWith(tripRunsReport({ data: scratch })))
    await table()

    expect(screen.queryByRole('region', { name: 'Against the quotations' })).not.toBeInTheDocument()
  })
})

describe('TripRunsReport, the rows (spec M6-06 AC-5, AC-6)', () => {
  it('lists each run with its money, "None" without a quotation', async () => {
    showReport()
    const rows = within(await table())

    expect(screen.getByText('Oldest start first · every status')).toBeInTheDocument()
    const hunza = within(rows.getByRole('row', { name: /Hunza and Skardu family trip/ }))
    expect(hunza.getByRole('link', { name: 'Hunza and Skardu family trip' })).toHaveAttribute(
      'href',
      `/admin/trip-runs/${RUN_ID}`,
    )
    expect(hunza.getByText('Farhan Malik · December 6th to 11th, 2026')).toBeInTheDocument()
    expect(hunza.getByText('Ongoing')).toBeInTheDocument()
    for (const amount of ['PKR 486,000', 'PKR 300,000', 'PKR 186,000', 'PKR 214,350', 'PKR 85,650', 'PKR 271,650']) {
      expect(hunza.getByText(amount)).toBeInTheDocument()
    }
    const beaconhouse = within(rows.getByRole('row', { name: /Beaconhouse Johar Town, Murree study tour/ }))
    expect(beaconhouse.getAllByText('None')).toHaveLength(3)
    expect(beaconhouse.getByText('Completed')).toBeInTheDocument()
    const attabad = within(rows.getByRole('row', { name: /Attabad Lake/ }))
    expect(attabad.getByText('- PKR 25,000')).toBeInTheDocument()
  })

  it('shows the runs as cards for phones', async () => {
    showReport()
    const cards = within(await screen.findByRole('list', { name: 'Trip runs' }))

    expect(cards.getByRole('link', { name: 'Murree & Nathia Gali winter getaway (Amna Siddiqui)' })).toBeInTheDocument()
    expect(cards.getByText('Amna Siddiqui · December 18th to 20th, 2026')).toBeInTheDocument()
    expect(cards.getByText('Total, 4 trip runs')).toBeInTheDocument()
  })

  it('ends with the total line and the footnote', async () => {
    showReport()
    const total = within(within(await table()).getByRole('row', { name: /Total, 4 trip runs/ }))

    for (const amount of ['PKR 582,000', 'PKR 710,000', 'PKR 252,000', 'PKR 530,750', 'PKR 179,250', 'PKR 367,650']) {
      expect(total.getByText(amount)).toBeInTheDocument()
    }
    expect(
      screen.getByText(
        "A run's figures count all its payments and expenses, whatever their date. Archived runs, payments and expenses never count.",
      ),
    ).toBeInTheDocument()
  })
})

describe('TripRunsReport, spent by category (spec M6-06 AC-7)', () => {
  it('lists each category, highest first, with its count and amount', async () => {
    showReport()
    const categories = within(await screen.findByRole('list', { name: 'Spent by category' }))

    expect(screen.getByText('These 4 runs · highest first')).toBeInTheDocument()
    const items = categories.getAllByRole('listitem')
    expect(items).toHaveLength(8)
    expect(within(items[0]!).getByText('Vehicle rent')).toBeInTheDocument()
    expect(within(items[0]!).getByText('5 expenses')).toBeInTheDocument()
    expect(within(items[0]!).getByText('PKR 174,000')).toBeInTheDocument()
    expect(within(items[7]!).getByText('Not in use')).toBeInTheDocument()
  })
})

describe('TripRunsReport, the empty and failed states (spec M6-06 AC-8, AC-9, Error behavior)', () => {
  it('says no run starts in the range, with zero figures and the CSV still there', async () => {
    showReport(answerWith(emptyReport()))

    expect(await screen.findByText('No trip runs start in this range')).toBeInTheDocument()
    expect(
      screen.getByText('Pick other dates. The CSV of this range has the header and a Total line of zeros.'),
    ).toBeInTheDocument()
    expect(card('Trip runs').getByText('0')).toBeInTheDocument()
    expect(card('Received').getByText('PKR 0')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Against the quotations' })).not.toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Spent by category' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeInTheDocument()
  })

  it('asks for a shorter range when the API refuses a long one', async () => {
    showReport(() => apiFailure(400, 'The range can be at most 366 days'), { from: '2025-01-01', to: '2026-12-31' })

    expect(await screen.findByText('The range can be at most 366 days')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Pick a shorter range' })).toBeInTheDocument()
    expect(screen.getByText('A report covers up to 366 days, for example one year.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Download CSV' })).not.toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('says the report failed to load, and asks again on Try again', async () => {
    const { report } = showReport(() => HttpResponse.error())

    expect(await screen.findByText('We could not load the report')).toBeInTheDocument()
    expect(screen.getByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Download CSV' })).not.toBeInTheDocument()

    server.use(tripRunsReportHandler().handler)
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await table()).toBeInTheDocument()
    expect(report.requests.length).toBeGreaterThan(0)
  })
})
