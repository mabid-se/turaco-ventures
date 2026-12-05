import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { parseContentList } from '@/lib/content-list'
import { VEHICLE_CHIPS } from '@/lib/vehicles'
import { archiveVehicleHandler, PRADO, vehicleListHandler } from '@/test/handlers/admin-vehicles'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import VehiclesManager from './VehiclesManager'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  window.history.replaceState(null, '', '/admin/transport')
})
afterEach(() => {
  toast.dismiss()
  window.history.replaceState(null, '', '/')
})

type Answer = (request: Request) => Response | Promise<Response>

function showVehicles({
  search = '',
  answer,
  canEdit = true,
}: { search?: string; answer?: Answer; canEdit?: boolean } = {}) {
  const list = vehicleListHandler(answer)
  server.use(list.handler)
  renderWithQuery(
    <>
      <VehiclesManager initial={parseContentList(new URLSearchParams(search), VEHICLE_CHIPS)} canEdit={canEdit} />
      <Toaster />
    </>,
  )
  return { list }
}

const listQueries = (requests: Request[]) =>
  requests.map((request) => new URL(request.url).searchParams).filter((query) => query.get('pageSize') !== '1')
const lastQuery = (requests: Request[]) => listQueries(requests).at(-1)
const table = () => screen.getByRole('table', { name: 'Transport' })
const rowOf = (name: string) => within(table()).getByRole('row', { name: new RegExp(name) })

describe('VehiclesManager, the list (spec M3-05 AC-1)', () => {
  it('shows the count, both tabs with their counts and the columns', async () => {
    showVehicles()

    expect(screen.getByRole('heading', { level: 1, name: 'Transport' })).toBeInTheDocument()
    expect(await screen.findByText('6 vehicles')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Active 6' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Archived 1' })).toBeInTheDocument()
    await screen.findByRole('row', { name: /Toyota Prado/ })
    expect(
      within(table())
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Vehicle', 'Type', 'Seats', 'Vendor', 'Status', 'Actions'])
  })

  it('shows the type, seats, vendor name or "None", the badges and the actions on each row', async () => {
    showVehicles()

    await screen.findByRole('row', { name: /Toyota Prado/ })
    const prado = within(rowOf('Toyota Prado'))
    expect(prado.getByRole('link', { name: 'Toyota Prado' })).toHaveAttribute('href', `/admin/transport/${PRADO.id}`)
    expect(prado.getByText('4x4 jeep')).toBeInTheDocument()
    expect(prado.getByText('6')).toBeInTheDocument()
    expect(prado.getByText('Karim Prado Skardu')).toBeInTheDocument()
    expect(prado.getByText('Published')).toBeInTheDocument()
    expect(prado.getByText('Price shown')).toBeInTheDocument()
    expect(prado.getByRole('link', { name: 'Open and edit Toyota Prado' })).toBeInTheDocument()
    expect(prado.getByRole('button', { name: 'Archive Toyota Prado' })).toBeInTheDocument()
    expect(within(rowOf('Toyota Hiace')).getByText('Van (Hiace)')).toBeInTheDocument()
    expect(within(rowOf('Honda Civic')).getByText('None')).toBeInTheDocument()
    const yutong = within(rowOf('Yutong bus'))
    expect(yutong.getByText('Draft')).toBeInTheDocument()
    expect(yutong.getByText('Price hidden')).toBeInTheDocument()
  })

  it('shows "Read only" and no actions for read-only roles (AC-9)', async () => {
    showVehicles({ canEdit: false })

    await screen.findByRole('row', { name: /Toyota Prado/ })
    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Add vehicle' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Archive / })).not.toBeInTheDocument()
  })
})

describe('VehiclesManager, search and chips (spec M3-05 AC-2)', () => {
  it('asks the API for the URL state, names the type, and keeps changes in the URL', async () => {
    const { list } = showVehicles({ search: 'q=prado&type=jeep&typeMode=exclude' })

    await screen.findByRole('row', { name: /Toyota Prado/ })
    expect(lastQuery(list.requests)?.toString()).toBe('page=1&pageSize=20&q=prado&type=jeep&typeMode=exclude')
    expect(screen.getByRole('button', { name: 'Type: not 4x4 jeep' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Status' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Draft' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))

    await waitFor(() => expect(lastQuery(list.requests)?.getAll('status')).toEqual(['draft']))
    expect(window.location.search).toBe('?q=prado&type=jeep&typeMode=exclude&status=draft')
  })

  it('offers the five types in the Type chip', async () => {
    showVehicles()

    await userEvent.click(await screen.findByRole('button', { name: 'Type' }))

    for (const type of ['Car', 'Van (Hiace)', '4x4 jeep', 'Coaster', 'Bus']) {
      expect(await screen.findByRole('option', { name: type })).toBeInTheDocument()
    }
  })

  it('shows "No vehicles match" and clears the filters', async () => {
    const { list } = showVehicles({ search: 'q=zzz', answer: () => HttpResponse.json(page([], { total: 0 })) })

    expect(await screen.findByText('No vehicles match')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!)

    await waitFor(() => expect(lastQuery(list.requests)?.get('q')).toBeNull())
    expect(window.location.search).toBe('')
  })
})

describe('VehiclesManager, the other states (spec M3-05 Error behavior)', () => {
  it('shows archived rows with the note and no actions', async () => {
    showVehicles({ search: 'tab=archived' })

    expect(
      await screen.findByText(
        'Archived vehicles are off the website and kept for old leads and trips. They cannot be restored yet.',
      ),
    ).toBeInTheDocument()
    const bolan = within(await screen.findByRole('row', { name: /Suzuki Bolan/ }))
    expect(bolan.getByText('Archived November 23rd, 2026')).toBeInTheDocument()
    expect(bolan.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows "No vehicles yet" with "Add vehicle" for editors', async () => {
    showVehicles({ answer: () => HttpResponse.json(page([], { total: 0 })) })

    expect(await screen.findByText('No vehicles yet')).toBeInTheDocument()
    expect(
      screen.getByText('Add the cars, vans, jeeps, coasters and buses we hire, each with a day rate.'),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Add vehicle' })).toHaveLength(2)
  })

  it('shows "We could not load the vehicles" with "Try again"', async () => {
    showVehicles({ answer: () => HttpResponse.json({ message: 'Down' }, { status: 500 }) })

    expect(await screen.findByText('We could not load the vehicles')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})

describe('VehiclesManager, archive (spec M3-05 AC-9)', () => {
  it('confirms with the mockup text, archives and toasts', async () => {
    const archive = archiveVehicleHandler()
    server.use(archive.handler)
    showVehicles()

    await screen.findByRole('row', { name: /Toyota Prado/ })
    await userEvent.click(within(rowOf('Toyota Prado')).getByRole('button', { name: 'Archive Toyota Prado' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Archive Toyota Prado?' })
    expect(
      within(dialog).getByText(
        'Toyota Prado leaves the transport page at once, with its day rates. Leads that asked for it keep the link. Archived vehicles cannot be restored yet.',
      ),
    ).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Vehicle archived')).toBeInTheDocument()
    expect(archive.requests).toHaveLength(1)
  })
})
