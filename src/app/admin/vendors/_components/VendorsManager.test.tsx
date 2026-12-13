import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { parseVendorList } from '@/lib/vendors'
import { page } from '@/test/handlers/staff'
import { archiveVendorHandler, vendorListHandler } from '@/test/handlers/vendors'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import VendorsManager from './VendorsManager'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  window.history.replaceState(null, '', '/admin/vendors')
})
afterEach(() => window.history.replaceState(null, '', '/'))

type Answer = (request: Request) => Response | Promise<Response>

function renderVendors({
  search = '',
  answer,
  canEdit = true,
}: { search?: string; answer?: Answer; canEdit?: boolean } = {}) {
  const list = vendorListHandler(answer)
  server.use(list.handler)
  renderWithQuery(
    <>
      <VendorsManager initial={parseVendorList(new URLSearchParams(search))} canEdit={canEdit} />
      <Toaster />
    </>,
  )
  return { list }
}

/** The list requests, without the two tab counts. */
const listQueries = (requests: Request[]) =>
  requests.map((request) => new URL(request.url).searchParams).filter((query) => query.get('pageSize') !== '1')
const lastQuery = (requests: Request[]) => listQueries(requests).at(-1)
const table = () => screen.getByRole('table', { name: 'Vendors' })
const rowOf = (name: string) => within(table()).getByRole('row', { name: new RegExp(name) })

describe('VendorsManager, the list (spec M3-02 AC-1)', () => {
  it('moves between the tabs with the arrow keys (spec M7-01 AC-5)', async () => {
    renderVendors()
    await screen.findByText('42 vendors')

    screen.getByRole('tab', { name: 'Active 42' }).focus()
    await userEvent.keyboard('{ArrowLeft}')

    expect(screen.getByRole('tab', { name: 'Archived 2' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Archived 2' })).toHaveFocus()
  })

  it('shows the count, both tabs with their counts and the rows A to Z', async () => {
    renderVendors()

    expect(screen.getByRole('heading', { level: 1, name: 'Vendors' })).toBeInTheDocument()
    expect(await screen.findByText('42 vendors')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Active 42' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Archived 2' })).toHaveAttribute('aria-selected', 'false')
    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })
    const headers = within(table())
      .getAllByRole('columnheader')
      .map((header) => header.textContent)
    expect(headers).toEqual(['Vendor', 'Types', 'Contact', 'City', 'Actions'])
    const names = within(table())
      .getAllByRole('link', { name: /^Karim|^Baltoro/ })
      .map((link) => link.textContent)
    expect(names).toEqual(['Baltoro Porters Group', 'Karim Hotel Skardu', 'Karim Prado Skardu'])
  })

  it('shows the code, types, contact and phone, city and the actions on each row', async () => {
    renderVendors()

    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })
    const karim = rowOf('Karim Hotel Skardu')
    for (const text of ['TVN-001', 'Hotel', 'Restaurant', 'Karim Baig', '+92 300 1234567', 'Skardu']) {
      expect(karim).toHaveTextContent(text)
    }
    expect(within(karim).getByRole('link', { name: 'Open and edit Karim Hotel Skardu' })).toHaveAttribute(
      'href',
      '/admin/vendors/6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f',
    )
    expect(within(karim).getByRole('button', { name: 'Archive Karim Hotel Skardu' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Add vendor' })).toHaveAttribute('href', '/admin/vendors/new')
  })

  it('shows the pages under the list', async () => {
    renderVendors()

    expect(await screen.findByText('Showing 1 to 20 of 42')).toBeInTheDocument()
  })
})

describe('VendorsManager, search and filters (spec M3-02 AC-2 to AC-5)', () => {
  it('searches by code, name or phone from page 1', async () => {
    const { list } = renderVendors({ search: 'page=2' })
    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })

    const box = screen.getByRole('searchbox', { name: 'Search vendors' })
    expect(box).toHaveAttribute('placeholder', 'Name, code or phone')
    await userEvent.type(box, 'tvn7{Enter}')

    await waitFor(() => expect(lastQuery(list.requests)?.get('q')).toBe('tvn7'))
    expect(lastQuery(list.requests)?.get('page')).toBe('1')
  })

  it('includes or excludes several types', async () => {
    const { list } = renderVendors()
    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })

    await userEvent.click(screen.getByRole('button', { name: 'Type' }))
    await userEvent.click(screen.getByRole('option', { name: 'Hotel' }))
    await userEvent.click(screen.getByRole('option', { name: 'Guide' }))
    await userEvent.click(screen.getByRole('button', { name: 'Exclude' }))

    await waitFor(() => expect(lastQuery(list.requests)?.get('typeMode')).toBe('exclude'))
    expect(lastQuery(list.requests)?.getAll('type')).toEqual(['hotel', 'guide'])
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.getByRole('button', { name: 'Type: not Hotel +1' })).toBeInTheDocument()
  })

  it('suggests common cities and adds the typed part of a city (Q2 A)', async () => {
    const { list } = renderVendors()
    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })

    await userEvent.click(screen.getByRole('button', { name: 'City' }))
    expect(screen.getByRole('option', { name: 'Chitral' })).toBeInTheDocument()
    await userEvent.type(screen.getByRole('combobox', { name: 'Search cities' }), 'sk')
    expect(screen.getByRole('option', { name: 'Skardu' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('option', { name: 'Add "sk"' }))

    await waitFor(() => expect(lastQuery(list.requests)?.getAll('city')).toEqual(['sk']))
    await userEvent.click(screen.getByRole('option', { name: 'sk' }))
    await waitFor(() => expect(lastQuery(list.requests)?.getAll('city')).toEqual([]))
  })

  it('keeps the filters in the URL and clears them all', async () => {
    const { list } = renderVendors({ search: 'q=karim&type=hotel' })
    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })
    expect(lastQuery(list.requests)?.get('q')).toBe('karim')

    await userEvent.click(screen.getByRole('tab', { name: 'Archived 2' }))
    expect(window.location.search).toBe('?tab=archived&q=karim&type=hotel')

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(window.location.search).toBe('?tab=archived')
  })
})

describe('VendorsManager, the Archived tab (spec M3-02 AC-6)', () => {
  it('lists archived vendors with the archived date, the note and no actions', async () => {
    renderVendors()
    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })

    await userEvent.click(screen.getByRole('tab', { name: 'Archived 2' }))

    const archived = await screen.findByRole('table', { name: 'Archived vendors' })
    const kalam = within(archived).getByRole('row', { name: /Kalam Valley Tours/ })
    for (const text of ['TVN-011', 'Tour operator', 'Swat', 'November 20th, 2026'])
      expect(kalam).toHaveTextContent(text)
    expect(within(kalam).queryByRole('button')).not.toBeInTheDocument()
    expect(
      screen.getByText('Archived vendors are kept for old trips and payments. They cannot be restored yet.'),
    ).toBeInTheDocument()
  })
})

describe('VendorsManager, archive (spec M3-02 AC-7)', () => {
  it('asks first, then archives with a toast and asks for the list again', async () => {
    const { list } = renderVendors()
    const archive = archiveVendorHandler()
    server.use(archive.handler)
    await screen.findByRole('row', { name: /Karim Prado Skardu/ })
    const before = listQueries(list.requests).length

    await userEvent.click(
      within(rowOf('Karim Prado Skardu')).getByRole('button', { name: 'Archive Karim Prado Skardu' }),
    )
    const dialog = screen.getByRole('alertdialog', { name: 'Archive Karim Prado Skardu?' })
    expect(dialog).toHaveTextContent('It leaves the vendor list.')
    expect(dialog).toHaveTextContent('Karim Prado Skardu (TVN-003) can no longer be picked for a hotel or vehicle.')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Vendor archived')).toBeInTheDocument()
    expect(screen.getByText('Karim Prado Skardu is in the Archived tab.')).toBeInTheDocument()
    expect(archive.requests).toHaveLength(1)
    expect(new URL(archive.requests[0]!.url).pathname).toBe(
      '/api/v1/admin/vendors/3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f',
    )
    await waitFor(() => expect(listQueries(list.requests).length).toBeGreaterThan(before))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('keeps the dialog open with the network line when the archive fails', async () => {
    renderVendors()
    server.use(archiveVendorHandler(() => HttpResponse.error()).handler)
    await screen.findByRole('row', { name: /Karim Prado Skardu/ })

    await userEvent.click(
      within(rowOf('Karim Prado Skardu')).getByRole('button', { name: 'Archive Karim Prado Skardu' }),
    )
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Archive' }))

    const dialog = screen.getByRole('alertdialog')
    expect(
      await within(dialog).findByText('We could not reach the server. Please try again in a minute.'),
    ).toBeVisible()
  })
})

describe('VendorsManager, list states (spec M3-02 Error behavior)', () => {
  it('shows "No vendors yet" with Add vendor when there are none', async () => {
    renderVendors({ answer: () => HttpResponse.json(page([], { total: 0 })) })

    expect(await screen.findByText('No vendors yet')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Add vendor' }).length).toBeGreaterThan(1)
  })

  it('shows "No vendors match" with Clear filters when the filters find nothing', async () => {
    renderVendors({ search: 'q=zzz', answer: () => HttpResponse.json(page([], { total: 0 })) })

    expect(await screen.findByText('No vendors match')).toBeInTheDocument()
    expect(screen.getByText('Try another name, code or phone, or clear the filters.')).toBeInTheDocument()
  })

  it('shows the error with Try again, which asks again', async () => {
    let fail = true
    renderVendors({ answer: () => (fail ? HttpResponse.error() : HttpResponse.json(page([], { total: 0 }))) })

    expect(await screen.findByText('We could not load the vendors')).toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('No vendors yet')).toBeInTheDocument()
  })
})

describe('VendorsManager, read only (spec M3-02 AC-12)', () => {
  it('shows "Read only" and no Add vendor, Open and edit or Archive', async () => {
    renderVendors({ canEdit: false })

    await screen.findByRole('row', { name: /Karim Hotel Skardu/ })
    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Add vendor' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Archive/ })).not.toBeInTheDocument()
    expect(within(rowOf('Karim Hotel Skardu')).getByRole('link', { name: 'Karim Hotel Skardu' })).toHaveAttribute(
      'href',
      '/admin/vendors/6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f',
    )
  })
})
