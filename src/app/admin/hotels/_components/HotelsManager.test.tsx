import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { parseContentList } from '@/lib/content-list'
import { HOTEL_CHIPS } from '@/lib/hotels'
import {
  archiveHotelHandler,
  hotelDestinationsHandler,
  hotelListHandler,
  KARIM_HOTEL,
  SKARDU,
} from '@/test/handlers/admin-hotels'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import HotelsManager from './HotelsManager'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  window.history.replaceState(null, '', '/admin/hotels')
})
afterEach(() => {
  toast.dismiss()
  window.history.replaceState(null, '', '/')
})

type Answer = (request: Request) => Response | Promise<Response>

function showHotels({
  search = '',
  answer,
  canEdit = true,
}: { search?: string; answer?: Answer; canEdit?: boolean } = {}) {
  const list = hotelListHandler(answer)
  server.use(list.handler, hotelDestinationsHandler().handler)
  renderWithQuery(
    <>
      <HotelsManager initial={parseContentList(new URLSearchParams(search), HOTEL_CHIPS)} canEdit={canEdit} />
      <Toaster />
    </>,
  )
  return { list }
}

const listQueries = (requests: Request[]) =>
  requests.map((request) => new URL(request.url).searchParams).filter((query) => query.get('pageSize') !== '1')
const lastQuery = (requests: Request[]) => listQueries(requests).at(-1)
const table = () => screen.getByRole('table', { name: 'Hotels' })
const rowOf = (name: string) => within(table()).getByRole('row', { name: new RegExp(name) })

describe('HotelsManager, the list (spec M3-04 AC-1)', () => {
  it('shows the count, both tabs with their counts and the columns', async () => {
    showHotels()

    expect(screen.getByRole('heading', { level: 1, name: 'Hotels' })).toBeInTheDocument()
    expect(await screen.findByText('9 hotels')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Active 9' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Archived 1' })).toBeInTheDocument()
    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })
    expect(
      within(table())
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Hotel', 'Destination', 'Stars', 'Vendor', 'Status', 'Actions'])
  })

  it('shows the destination, stars, vendor name or "None", the badges and the actions on each row', async () => {
    showHotels()

    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })
    const karim = within(rowOf('Karim Hotel Skardu'))
    expect(karim.getByRole('link', { name: 'Karim Hotel Skardu' })).toHaveAttribute(
      'href',
      `/admin/hotels/${KARIM_HOTEL.id}`,
    )
    expect(karim.getByText('Skardu')).toBeInTheDocument()
    expect(karim.getByRole('img', { name: '3 stars' })).toBeInTheDocument()
    expect(karim.getAllByText('Karim Hotel Skardu')).toHaveLength(2)
    expect(karim.getByText('Published')).toBeInTheDocument()
    expect(karim.getByText('Price shown')).toBeInTheDocument()
    expect(karim.getByRole('link', { name: 'Open and edit Karim Hotel Skardu' })).toBeInTheDocument()
    expect(karim.getByRole('button', { name: 'Archive Karim Hotel Skardu' })).toBeInTheDocument()
    expect(within(rowOf('Apricot Garden Hotel')).getByText('None')).toBeInTheDocument()
    expect(within(rowOf('Batakundi Camp Resort')).getByText('No rating')).toBeInTheDocument()
    const kalam = within(rowOf('Kalam Valley Cottages'))
    expect(kalam.getByText('Draft')).toBeInTheDocument()
    expect(kalam.getByText('Price hidden')).toBeInTheDocument()
  })

  it('shows "Read only" and no actions for read-only roles (AC-11)', async () => {
    showHotels({ canEdit: false })

    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })
    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Add hotel' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Archive / })).not.toBeInTheDocument()
  })
})

describe('HotelsManager, search and chips (spec M3-04 AC-2)', () => {
  it('asks the API for the URL state, names the destination, and keeps changes in the URL', async () => {
    const { list } = showHotels({ search: `q=karim&destinationId=${SKARDU.id}&destinationIdMode=exclude` })

    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })
    expect(lastQuery(list.requests)?.toString()).toBe(
      `page=1&pageSize=20&q=karim&destinationId=${SKARDU.id}&destinationIdMode=exclude`,
    )
    expect(await screen.findByRole('button', { name: 'Destination: not Skardu' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Status' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Price hidden' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))

    await waitFor(() => expect(lastQuery(list.requests)?.getAll('status')).toEqual(['price_hidden']))
    expect(window.location.search).toBe(
      `?q=karim&destinationId=${SKARDU.id}&destinationIdMode=exclude&status=price_hidden`,
    )
  })

  it('offers the active destinations in the Destination chip', async () => {
    showHotels()

    await userEvent.click(await screen.findByRole('button', { name: 'Destination' }))

    expect(await screen.findByRole('option', { name: 'Skardu' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Hunza Valley' })).toBeInTheDocument()
  })

  it('shows "No hotels match" and clears the filters', async () => {
    const { list } = showHotels({ search: 'q=zzz', answer: () => HttpResponse.json(page([], { total: 0 })) })

    expect(await screen.findByText('No hotels match')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!)

    await waitFor(() => expect(lastQuery(list.requests)?.get('q')).toBeNull())
    expect(window.location.search).toBe('')
  })
})

describe('HotelsManager, the other states (spec M3-04 Error behavior)', () => {
  it('shows archived rows with the note and no actions', async () => {
    showHotels({ search: 'tab=archived' })

    expect(
      await screen.findByText(
        'Archived hotels are off the website and kept for old leads and trips. They cannot be restored yet.',
      ),
    ).toBeInTheDocument()
    const oldLake = within(await screen.findByRole('row', { name: /Old Lake Hotel/ }))
    expect(oldLake.getByText('Archived November 22nd, 2026')).toBeInTheDocument()
    expect(oldLake.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows "No hotels yet" with "Add hotel" for editors', async () => {
    showHotels({ answer: () => HttpResponse.json(page([], { total: 0 })) })

    expect(await screen.findByText('No hotels yet')).toBeInTheDocument()
    expect(screen.getByText('Add the hotels we book, with their room types and nightly rates.')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Add hotel' })).toHaveLength(2)
  })

  it('shows "We could not load the hotels" with "Try again"', async () => {
    showHotels({ answer: () => HttpResponse.json({ message: 'Down' }, { status: 500 }) })

    expect(await screen.findByText('We could not load the hotels')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})

describe('HotelsManager, archive (spec M3-04 AC-11)', () => {
  it('confirms with the mockup text, archives and toasts', async () => {
    const archive = archiveHotelHandler()
    server.use(archive.handler)
    showHotels()

    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })
    await userEvent.click(
      within(rowOf('Karim Hotel Skardu')).getByRole('button', { name: 'Archive Karim Hotel Skardu' }),
    )
    const dialog = await screen.findByRole('alertdialog', { name: 'Archive Karim Hotel Skardu?' })
    expect(
      within(dialog).getByText(
        'Karim Hotel Skardu leaves the hotels page at once, with its room types and rates. Leads that asked for it keep the link. Archived hotels cannot be restored yet.',
      ),
    ).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Hotel archived')).toBeInTheDocument()
    expect(archive.requests).toHaveLength(1)
  })
})
