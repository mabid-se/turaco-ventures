import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import type { ComponentType } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import DestinationsManager from '@/app/admin/destinations/_components/DestinationsManager'
import HotelsManager from '@/app/admin/hotels/_components/HotelsManager'
import VehiclesManager from '@/app/admin/transport/_components/VehiclesManager'
import TripsManager from '@/app/admin/trips/_components/TripsManager'
import { type ContentChips, type ContentListState, parseContentList } from '@/lib/content-list'
import { DESTINATION_CHIPS } from '@/lib/destinations'
import { HOTEL_CHIPS } from '@/lib/hotels'
import { TRIP_CHIPS } from '@/lib/trips-admin'
import { VEHICLE_CHIPS } from '@/lib/vehicles'
import { destinationListHandler, destinationRow, NARAN } from '@/test/handlers/admin-destinations'
import { hotelDestinationsHandler, hotelListHandler, hotelRow } from '@/test/handlers/admin-hotels'
import { tripDestinationsHandler, tripListHandler, tripRow } from '@/test/handlers/admin-trips'
import { vehicleListHandler, vehicleRow } from '@/test/handlers/admin-vehicles'
import { type ContentKind, creatorsHandler, HINA } from '@/test/handlers/content-creators'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  window.history.replaceState(null, '', '/admin')
})

type Answer = (request: Request) => Response | Promise<Response>
type Recorded = { handler: Parameters<typeof server.use>[0]; requests: Request[] }
type ManagerProps = { initial: ContentListState; canEdit: boolean }

interface List {
  name: string
  kind: ContentKind
  Manager: ComponentType<ManagerProps>
  chips: ContentChips
  listHandler: (answer?: Answer) => Recorded
  /** Two rows: Hina's first, then one added before anyone was recorded. */
  rows: () => unknown[]
  extra: () => Recorded['handler'][]
}

const LISTS: List[] = [
  {
    name: 'Destinations',
    kind: 'destinations',
    Manager: DestinationsManager as ComponentType<ManagerProps>,
    chips: DESTINATION_CHIPS,
    listHandler: destinationListHandler,
    rows: () => [destinationRow(NARAN), destinationRow(NARAN, { id: 'd-old', name: 'Old Place', createdBy: null })],
    extra: () => [],
  },
  {
    name: 'Hotels',
    kind: 'hotels',
    Manager: HotelsManager as ComponentType<ManagerProps>,
    chips: HOTEL_CHIPS,
    listHandler: hotelListHandler,
    rows: () => [
      hotelRow({ id: 'h-1', name: 'Apricot Garden Hotel' }),
      hotelRow({ id: 'h-old', name: 'Old Place', createdBy: null }),
    ],
    extra: () => [hotelDestinationsHandler().handler],
  },
  {
    name: 'Vehicles',
    kind: 'vehicles',
    Manager: VehiclesManager as ComponentType<ManagerProps>,
    chips: VEHICLE_CHIPS,
    listHandler: vehicleListHandler,
    rows: () => [
      vehicleRow({ id: 'v-1', name: 'Honda Civic' }),
      vehicleRow({ id: 'v-old', name: 'Old Place', createdBy: null }),
    ],
    extra: () => [],
  },
  {
    name: 'Trips',
    kind: 'trips',
    Manager: TripsManager as ComponentType<ManagerProps>,
    chips: TRIP_CHIPS,
    listHandler: tripListHandler,
    rows: () => [
      tripRow({ id: 't-1', title: 'Naran Weekend' }),
      tripRow({ id: 't-old', title: 'Old Place', createdBy: null }),
    ],
    extra: () => [tripDestinationsHandler().handler],
  },
]

const listQueries = (requests: Request[]) =>
  requests.map((request) => new URL(request.url).searchParams).filter((query) => query.get('pageSize') !== '1')
const lastQuery = (requests: Request[]) => listQueries(requests).at(-1)
const filters = () => screen.getByRole('search')

describe.each(LISTS)('"Added by" on the $name list (spec M3-10)', (list) => {
  function show({ search = '', people }: { search?: string; people?: Answer } = {}) {
    const handler = list.listHandler(() => HttpResponse.json(page(list.rows() as never[], { total: 2 })))
    server.use(handler.handler, creatorsHandler(list.kind, people).handler, ...list.extra())
    renderWithQuery(<list.Manager initial={parseContentList(new URLSearchParams(search), list.chips)} canEdit />)
    return handler
  }

  it('AC-1 AC-2 has the chip after Status, with Unknown first, then the people by name', async () => {
    show()
    await screen.findByRole('row', { name: /Old Place/ })

    const status = within(filters()).getByRole('button', { name: 'Status' })
    const addedBy = within(filters()).getByRole('button', { name: 'Added by' })
    expect(status.compareDocumentPosition(addedBy) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await userEvent.click(addedBy)
    // Unknown shows at once and the people arrive later, so wait for the whole list, not the first option.
    await waitFor(() =>
      expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
        'Unknown',
        'Bilal Khan',
        'Hina Raza',
      ]),
    )
  })

  it('AC-3 AC-4 filters by a person, back on page 1, and keeps it in the address', async () => {
    const requests = show({ search: 'page=2' })
    await screen.findByRole('row', { name: /Old Place/ })

    await userEvent.click(within(filters()).getByRole('button', { name: 'Added by' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Hina Raza' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))

    await waitFor(() => expect(lastQuery(requests.requests)?.getAll('createdBy')).toEqual([HINA.id]))
    expect(lastQuery(requests.requests)?.get('page')).toBe('1')
    expect(window.location.search).toBe(`?createdBy=${HINA.id}`)
    expect(within(filters()).getByRole('button', { name: 'Added by: Hina Raza' })).toBeInTheDocument()
  })

  it('AC-4 AC-5 reads Unknown and Exclude from the address, ignoring other values', async () => {
    const requests = show({ search: 'createdBy=unknown&createdBy=someone&createdByMode=exclude' })
    await screen.findByRole('row', { name: /Old Place/ })

    expect(lastQuery(requests.requests)?.toString()).toBe('page=1&pageSize=20&createdBy=unknown&createdByMode=exclude')
    expect(within(filters()).getByRole('button', { name: 'Added by: not Unknown' })).toBeInTheDocument()
  })

  it('AC-6 shows who added each row, or that no one is known', async () => {
    show()
    const old = await screen.findByRole('row', { name: /Old Place/ })

    expect(within(old).getByText('Added by: unknown')).toBeInTheDocument()
    expect(screen.getAllByText('Added by Hina Raza')).toHaveLength(1)
  })

  it('AC-8 keeps Unknown and offers Try again when the people cannot load', async () => {
    show({ people: () => HttpResponse.json({ message: 'Down' }, { status: 500 }) })
    await screen.findByRole('row', { name: /Old Place/ })

    expect(await within(filters()).findByText('Could not load the team')).toBeInTheDocument()
    expect(within(filters()).getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    await userEvent.click(within(filters()).getByRole('button', { name: 'Added by' }))
    const options = await screen.findAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual(['Unknown'])
  })
})
