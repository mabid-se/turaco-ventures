import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { parseContentList } from '@/lib/content-list'
import { DESTINATION_CHIPS } from '@/lib/destinations'
import { archiveDestinationHandler, destinationListHandler } from '@/test/handlers/admin-destinations'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import DestinationsManager from './DestinationsManager'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  window.history.replaceState(null, '', '/admin/destinations')
})
afterEach(() => {
  toast.dismiss()
  window.history.replaceState(null, '', '/')
})

type Answer = (request: Request) => Response | Promise<Response>

function showDestinations({
  search = '',
  answer,
  canEdit = true,
}: { search?: string; answer?: Answer; canEdit?: boolean } = {}) {
  const list = destinationListHandler(answer)
  server.use(list.handler)
  renderWithQuery(
    <>
      <DestinationsManager
        initial={parseContentList(new URLSearchParams(search), DESTINATION_CHIPS)}
        canEdit={canEdit}
      />
      <Toaster />
    </>,
  )
  return { list }
}

const listQueries = (requests: Request[]) =>
  requests.map((request) => new URL(request.url).searchParams).filter((query) => query.get('pageSize') !== '1')
const lastQuery = (requests: Request[]) => listQueries(requests).at(-1)
const table = () => screen.getByRole('table', { name: 'Destinations' })
const rowOf = (name: string) => within(table()).getByRole('row', { name: new RegExp(name) })

describe('DestinationsManager, the list (spec M3-03 AC-1)', () => {
  it('moves between the tabs with the arrow keys (spec M7-01 AC-5)', async () => {
    showDestinations()
    await screen.findByText('8 destinations')

    screen.getByRole('tab', { name: 'Active 8' }).focus()
    await userEvent.keyboard('{ArrowRight}')

    expect(screen.getByRole('tab', { name: 'Archived 1' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Archived 1' })).toHaveFocus()
  })

  it('shows the count, both tabs with their counts and the rows in sort order', async () => {
    showDestinations()

    expect(screen.getByRole('heading', { level: 1, name: 'Destinations' })).toBeInTheDocument()
    expect(await screen.findByText('8 destinations')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Active 8' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Archived 1' })).toBeInTheDocument()
    await screen.findByRole('row', { name: /Naran & Kaghan/ })
    expect(
      within(table())
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Destination', 'Region', 'Status', 'Order', 'Changed', 'Actions'])
  })

  it('shows the web address, region, badges, order, changed date and the actions on each row', async () => {
    showDestinations()

    await screen.findByRole('row', { name: /Naran & Kaghan/ })
    const naran = within(rowOf('Naran & Kaghan'))
    expect(naran.getByRole('link', { name: 'Naran & Kaghan' })).toHaveAttribute(
      'href',
      '/admin/destinations/9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d',
    )
    for (const text of [
      '/destinations/naran-kaghan',
      'Khyber Pakhtunkhwa',
      'Published',
      'Featured',
      'November 28th, 2026',
    ]) {
      expect(naran.getByText(text)).toBeInTheDocument()
    }
    expect(naran.getByRole('link', { name: 'Open and edit Naran & Kaghan' })).toBeInTheDocument()
    expect(naran.getByRole('button', { name: 'Archive Naran & Kaghan' })).toBeInTheDocument()
    expect(within(rowOf('Kumrat Valley')).getByText('Draft')).toBeInTheDocument()
  })

  it('shows "Read only" and no actions for read-only roles (AC-12)', async () => {
    showDestinations({ canEdit: false })

    await screen.findByRole('row', { name: /Naran & Kaghan/ })
    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Add destination' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Archive / })).not.toBeInTheDocument()
  })
})

describe('DestinationsManager, search and chips (spec M3-03 AC-2)', () => {
  it('asks the API for the URL state, and keeps changes in the URL', async () => {
    const { list } = showDestinations({ search: 'q=naran&region=punjab&regionMode=exclude' })

    await screen.findByRole('row', { name: /Naran & Kaghan/ })
    expect(lastQuery(list.requests)?.toString()).toBe('page=1&pageSize=20&q=naran&region=punjab&regionMode=exclude')
    expect(screen.getByRole('button', { name: 'Region: not Punjab' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Status' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Draft' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))

    await waitFor(() => expect(lastQuery(list.requests)?.getAll('status')).toEqual(['draft']))
    expect(window.location.search).toBe('?q=naran&region=punjab&regionMode=exclude&status=draft')
  })

  it('shows "No destinations match" and clears the filters', async () => {
    const { list } = showDestinations({
      search: 'q=zzz',
      answer: () => HttpResponse.json(page([], { total: 0 })),
    })

    expect(await screen.findByText('No destinations match')).toBeInTheDocument()
    expect(screen.getByText('Try another search, or clear the filters.')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!)

    await waitFor(() => expect(lastQuery(list.requests)?.get('q')).toBeNull())
    expect(window.location.search).toBe('')
  })
})

describe('DestinationsManager, the other states (spec M3-03 AC-3, Error behavior)', () => {
  it('shows archived rows with the note, the reserved web address and no actions', async () => {
    showDestinations({ search: 'tab=archived' })

    expect(
      await screen.findByText(
        'Archived destinations are off the website and kept for old leads and trips. They cannot be restored yet.',
      ),
    ).toBeInTheDocument()
    const deosai = within(await screen.findByRole('row', { name: /Deosai Plains/ }))
    expect(deosai.getByText('Archived November 21st, 2026')).toBeInTheDocument()
    expect(deosai.getByText('/destinations/deosai-plains stays reserved')).toBeInTheDocument()
    expect(deosai.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows "No destinations yet" with "Add destination" for editors', async () => {
    showDestinations({ answer: () => HttpResponse.json(page([], { total: 0 })) })

    expect(await screen.findByText('No destinations yet')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Add the valleys and towns we take people to. Each needs a summary, a description and a photo before it is published.',
      ),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Add destination' })).toHaveLength(2)
  })

  it('shows the error with "Try again", which asks once more', async () => {
    const { list } = showDestinations({ answer: () => HttpResponse.json({ message: 'Down' }, { status: 500 }) })

    expect(await screen.findByText('We could not load the destinations')).toBeInTheDocument()
    const before = listQueries(list.requests).length
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(listQueries(list.requests).length).toBeGreaterThan(before))
  })
})

describe('DestinationsManager, archive (spec M3-03 AC-12)', () => {
  it('confirms with the mockup text, archives and toasts', async () => {
    const archive = archiveDestinationHandler()
    server.use(archive.handler)
    showDestinations()

    await screen.findByRole('row', { name: /Naran & Kaghan/ })
    await userEvent.click(within(rowOf('Naran & Kaghan')).getByRole('button', { name: 'Archive Naran & Kaghan' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Archive Naran & Kaghan?' })
    expect(within(dialog).getByText('It leaves the website and the list.')).toBeInTheDocument()
    expect(
      within(dialog).getByText(
        'Naran & Kaghan leaves the website at once. Its hotels, trips and leads keep the link, and its web address stays reserved. Archived destinations cannot be restored yet.',
      ),
    ).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Destination archived')).toBeInTheDocument()
    expect(archive.requests).toHaveLength(1)
  })
})
