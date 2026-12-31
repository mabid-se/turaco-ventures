import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { parseContentList } from '@/lib/content-list'
import { TRIP_CHIPS } from '@/lib/trips-admin'
import { archiveTripHandler, NARAN_TRIP, tripListHandler } from '@/test/handlers/admin-trips'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import TripsManager from './TripsManager'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  window.history.replaceState(null, '', '/admin/trips')
})
afterEach(() => {
  toast.dismiss()
  window.history.replaceState(null, '', '/')
})

type Answer = (request: Request) => Response | Promise<Response>

function showTrips({
  search = '',
  answer,
  canEdit = true,
}: { search?: string; answer?: Answer; canEdit?: boolean } = {}) {
  const list = tripListHandler(answer)
  server.use(list.handler)
  renderWithQuery(
    <>
      <TripsManager initial={parseContentList(new URLSearchParams(search), TRIP_CHIPS)} canEdit={canEdit} />
      <Toaster />
    </>,
  )
  return { list }
}

const listQueries = (requests: Request[]) =>
  requests.map((request) => new URL(request.url).searchParams).filter((query) => query.get('pageSize') !== '1')
const lastQuery = (requests: Request[]) => listQueries(requests).at(-1)
const table = () => screen.getByRole('table', { name: 'Trips' })
const rowOf = (name: string) => within(table()).getByRole('row', { name: new RegExp(name) })
const NARAN = 'Naran, Kaghan & Babusar Top'

describe('TripsManager, the list (spec M3-06 AC-1)', () => {
  it('shows the count, both tabs with their counts and the columns', async () => {
    showTrips()

    expect(screen.getByRole('heading', { level: 1, name: 'Trips' })).toBeInTheDocument()
    expect(await screen.findByText('6 trips')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Active 6' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Archived 1' })).toBeInTheDocument()
    await screen.findByRole('row', { name: /Naran/ })
    expect(
      within(table())
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Trip', 'Categories', 'Base price', 'Next departure', 'Status', 'Actions'])
  })

  it('shows the type and days, categories, price, next departure, badges and actions on each row', async () => {
    showTrips()

    await screen.findByRole('row', { name: /Naran/ })
    const naran = within(rowOf('Naran'))
    expect(naran.getByRole('link', { name: NARAN })).toHaveAttribute('href', `/admin/trips/${NARAN_TRIP.slug}`)
    expect(naran.getByText('Both · 3 days')).toBeInTheDocument()
    for (const category of ['Students', 'Families', 'Friends and solo']) {
      expect(naran.getByText(category)).toBeInTheDocument()
    }
    expect(naran.getByText('PKR 16,500')).toBeInTheDocument()
    expect(naran.getByText('May 6th, 2027')).toBeInTheDocument()
    expect(naran.getByText('Published')).toBeInTheDocument()
    expect(naran.getByText('Featured')).toBeInTheDocument()
    expect(naran.getByRole('link', { name: `Open and edit ${NARAN}` })).toBeInTheDocument()
    expect(naran.getByRole('button', { name: `Archive ${NARAN}` })).toBeInTheDocument()
    expect(within(rowOf('Shogran')).getByText('None (flexible)')).toBeInTheDocument()
    expect(within(rowOf('Hunza')).getByText('None yet')).toBeInTheDocument()
    const galyat = within(rowOf('Galyat'))
    expect(galyat.getByText('Draft')).toBeInTheDocument()
    expect(galyat.getByText('Corporate teams')).toBeInTheDocument()
  })

  it('shows "Read only" and no actions for read-only roles (AC-9)', async () => {
    showTrips({ canEdit: false })

    await screen.findByRole('row', { name: /Naran/ })
    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Add trip' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Archive / })).not.toBeInTheDocument()
  })
})

describe('TripsManager, search and chips (spec M3-06 AC-2)', () => {
  it('asks the API for the URL state, names the chips, and keeps changes in the URL', async () => {
    const { list } = showTrips({ search: 'q=naran&category=families&categoryMode=exclude' })

    await screen.findByRole('row', { name: /Naran/ })
    expect(lastQuery(list.requests)?.toString()).toBe(
      'page=1&pageSize=20&q=naran&category=families&categoryMode=exclude',
    )
    expect(screen.getByRole('button', { name: 'Category: not Families' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Trip type' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Both' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))

    await waitFor(() => expect(lastQuery(list.requests)?.getAll('type')).toEqual(['both']))
    expect(window.location.search).toBe('?q=naran&category=families&categoryMode=exclude&type=both')
  })

  it('offers the six categories and the three statuses', async () => {
    showTrips()

    await userEvent.click(await screen.findByRole('button', { name: 'Category' }))
    for (const category of [
      'Students',
      'Families',
      'Honeymoon',
      'Friends and solo',
      'Corporate teams',
      'Visitors from abroad',
    ]) {
      expect(await screen.findByRole('option', { name: category })).toBeInTheDocument()
    }
    expect(screen.queryByRole('option', { name: 'Custom trip' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))

    await userEvent.click(screen.getByRole('button', { name: 'Status' }))
    for (const status of ['Published', 'Draft', 'Featured']) {
      expect(await screen.findByRole('option', { name: status })).toBeInTheDocument()
    }
  })

  it('shows "No trips match" and clears the filters', async () => {
    const { list } = showTrips({ search: 'q=zzz', answer: () => HttpResponse.json(page([], { total: 0 })) })

    expect(await screen.findByText('No trips match')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!)

    await waitFor(() => expect(lastQuery(list.requests)?.get('q')).toBeNull())
    expect(window.location.search).toBe('')
  })
})

describe('TripsManager, the other states (spec M3-06 Error behavior)', () => {
  it('shows archived rows with the note and no actions', async () => {
    showTrips({ search: 'tab=archived' })

    expect(
      await screen.findByText(
        'Archived trips are off the website and kept for old leads and bookings. They cannot be restored yet.',
      ),
    ).toBeInTheDocument()
    const swat = within(await screen.findByRole('row', { name: /Swat and Kalam/ }))
    expect(swat.getByText('Archived November 23rd, 2026')).toBeInTheDocument()
    expect(swat.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows "No trips yet" with "Add trip" for editors', async () => {
    showTrips({ answer: () => HttpResponse.json(page([], { total: 0 })) })

    expect(await screen.findByText('No trips yet')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Add trip' })).toHaveLength(2)
  })

  it('shows "We could not load the trips" with "Try again"', async () => {
    showTrips({ answer: () => HttpResponse.json({ message: 'Down' }, { status: 500 }) })

    expect(await screen.findByText('We could not load the trips')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})

describe('TripsManager, archive (spec M3-06 AC-9)', () => {
  it('confirms, archives and toasts "Trip archived"', async () => {
    const archive = archiveTripHandler()
    server.use(archive.handler)
    showTrips()

    await screen.findByRole('row', { name: /Naran/ })
    await userEvent.click(within(rowOf('Naran')).getByRole('button', { name: `Archive ${NARAN}` }))
    const dialog = await screen.findByRole('alertdialog', { name: `Archive ${NARAN}?` })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Trip archived')).toBeInTheDocument()
    expect(archive.requests).toHaveLength(1)
  })
})
