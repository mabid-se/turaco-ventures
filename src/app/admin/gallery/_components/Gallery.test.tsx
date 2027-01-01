import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import { parseContentList } from '@/lib/content-list'
import { galleryChips } from '@/lib/gallery'
import { axeViolations } from '@/test/axe'
import {
  galleryPhoto,
  galleryVideo,
  mediaDetail,
  mediaFileHandler,
  mediaListAnswer,
  mediaListHandler,
  mediaUploadHandlers,
  queriesOf,
} from '@/test/handlers/gallery'
import { photoFile, storageFailure, storageHandlers } from '@/test/handlers/photos'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import Gallery from './Gallery'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push }) }))
afterEach(() => {
  push.mockReset()
  window.history.replaceState(null, '', '/')
})

const show = (role: Role = 'admin', search = '') => {
  window.history.replaceState(null, '', `/admin/gallery${search}`)
  const canHide = role !== 'operations'
  const initial = parseContentList(new URLSearchParams(search), galleryChips(canHide))
  return renderWithQuery(<Gallery initial={initial} role={role} />)
}
const files = async () => within(await screen.findByRole('list', { name: 'Files' })).getAllByRole('button')
const group = (name: string) => within(screen.getByRole('group', { name }))
const uploadInput = () => screen.getByLabelText('Upload')

describe('Gallery, the list (spec M9-04 AC-1)', () => {
  it('shows each file with its caption, its use and a mark on videos', async () => {
    server.use(mediaListHandler().handler)
    show()

    const [photo, video] = await files()
    expect(photo).toHaveAccessibleName('Hunza Valley in autumn Used on 2 pages')
    expect(video).toHaveAccessibleName('Video No caption Not used')
  })

  it('pages by 20', async () => {
    const list = mediaListHandler(undefined, 64)
    server.use(list.handler)
    show()

    expect(await screen.findByText('Showing 1 to 20 of 64')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Page 2' }))

    await waitFor(() => expect(queriesOf(list.requests)).toEqual(['page=1', 'page=2']))
    expect(window.location.search).toBe('?page=2')
  })

  it('goes to the last page when the open page has no files any more', async () => {
    const list = mediaListAnswer((request) => {
      const page = Number(new URL(request.url).searchParams.get('page'))
      return HttpResponse.json({ data: page > 3 ? [] : [galleryPhoto()], meta: { page, pageSize: 20, total: 60 } })
    })
    server.use(list.handler)
    show('admin', '?page=4')

    expect(await screen.findByText('Showing 41 to 60 of 60')).toBeInTheDocument()
    expect(window.location.search).toBe('?page=3')
  })

  it('says "No files yet" with Upload when the gallery is empty', async () => {
    server.use(mediaListHandler([]).handler)
    show()

    expect(await screen.findByRole('heading', { name: 'No files yet' })).toBeInTheDocument()
    expect(screen.getAllByLabelText('Upload')).toHaveLength(2)
  })

  it('says the list failed, and tries again', async () => {
    let fails = true
    server.use(
      mediaListAnswer(() => {
        if (fails) return apiError(500, 'Boom')
        return HttpResponse.json({ data: [galleryPhoto()], meta: { page: 1, pageSize: 20, total: 1 } })
      }).handler,
    )
    show()

    expect(await screen.findByText('We could not load the gallery')).toBeInTheDocument()
    fails = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await files()).toHaveLength(1)
  })

  it('has no problems axe can find', async () => {
    server.use(mediaListHandler().handler)
    show()
    await files()

    expect(await axeViolations(document.body)).toEqual([])
  })
})

describe('Gallery, search and filters (spec M9-04 AC-2, AC-6)', () => {
  it('keeps the search and each filter in the address, and clears them', async () => {
    const list = mediaListHandler()
    server.use(list.handler)
    show()
    await files()

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search the gallery' }), 'Hunza{Enter}')
    await userEvent.click(group('Type').getByRole('button', { name: 'Videos' }))
    await userEvent.click(group('Use').getByRole('button', { name: 'Not used' }))

    await waitFor(() => expect(queriesOf(list.requests).at(-1)).toBe('page=1&search=Hunza&type=video&used=false'))
    expect(window.location.search).toBe('?q=Hunza&type=video&used=false')
    expect(group('Type').getByRole('button', { name: 'Videos' })).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(window.location.search).toBe('')
  })

  it('lists hidden files for an admin', async () => {
    const list = mediaListHandler([galleryPhoto({ hidden: true })])
    server.use(list.handler)
    show('admin', '?hidden=true')

    expect((await files())[0]).toHaveAccessibleName('Hidden Hunza Valley in autumn Used on 2 pages')
    expect(queriesOf(list.requests)).toEqual(['page=1&hidden=true'])
    await userEvent.click(group('Hidden files').getByRole('button', { name: 'Shown' }))
    await waitFor(() => expect(queriesOf(list.requests).at(-1)).toBe('page=1'))
  })

  it('has no Hidden filter for operations', async () => {
    server.use(mediaListHandler().handler)
    show('operations')
    await files()

    expect(screen.queryByRole('group', { name: 'Hidden files' })).not.toBeInTheDocument()
  })

  it('says "No files match" with "Clear filters"', async () => {
    server.use(mediaListHandler([]).handler)
    show('admin', '?q=zzz')

    expect(await screen.findByRole('heading', { name: 'No files match' })).toBeInTheDocument()
    // One beside the filters, one in the empty list.
    expect(screen.getAllByRole('button', { name: 'Clear filters' })).toHaveLength(2)
  })
})

describe('Gallery, opening a file (spec M9-04 AC-4)', () => {
  it('opens the file in a sheet, with its id in the address, and closes it', async () => {
    server.use(
      mediaListHandler().handler,
      mediaFileHandler(() => HttpResponse.json(mediaDetail(galleryVideo()))).handler,
    )
    show('admin', '?type=video')

    await userEvent.click((await files())[1]!)
    const sheet = await screen.findByRole('dialog', { name: 'File' })
    expect(window.location.search).toBe(`?type=video&id=${galleryVideo().id}`)

    await userEvent.click(within(sheet).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(window.location.search).toBe('?type=video')
  })
})

describe('Gallery, uploads (spec M9-04 AC-3)', () => {
  const stored = () => new HttpResponse(null, { status: 200, headers: { 'Access-Control-Allow-Origin': '*' } })

  it('shows the progress, asks before leaving, then says the files were added', async () => {
    const answer = holdAnswer()
    const list = mediaListHandler()
    const storage = storageHandlers(async () => {
      await answer.held
      return stored()
    })
    server.use(list.handler, ...mediaUploadHandlers().handlers, ...storage.handlers)
    show()
    await files()

    await userEvent.upload(uploadInput(), [photoFile('a.jpg', 10), photoFile('b.jpg', 10)])
    const panel = within(await screen.findByRole('region', { name: 'Uploads' }))
    expect(panel.getByRole('heading', { name: 'Uploading: 0 of 2 added' })).toBeInTheDocument()
    expect(panel.getByRole('progressbar', { name: 'Uploading a.jpg' })).toBeInTheDocument()
    expect(panel.getByText('Waiting')).toBeInTheDocument()

    const link = document.createElement('a')
    link.href = '/admin/trips'
    document.body.append(link)
    fireEvent.click(link)
    const question = within(await screen.findByRole('alertdialog', { name: 'Leave while files upload?' }))
    expect(question.getByText('2 files are not in the gallery yet. Leaving stops them.')).toBeInTheDocument()
    await userEvent.click(question.getByRole('button', { name: 'Stay' }))
    link.remove()

    answer.release()
    expect(await panel.findByRole('heading', { name: '2 files added' })).toBeInTheDocument()
    await waitFor(() => expect(list.requests.length).toBeGreaterThan(1))
    await userEvent.click(panel.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('region', { name: 'Uploads' })).not.toBeInTheDocument()
  })

  it('offers "Try again" and "Cancel" on a failed file', async () => {
    let sent = 0
    const storage = storageHandlers(() => (++sent === 1 ? storageFailure() : stored()))
    server.use(mediaListHandler().handler, ...mediaUploadHandlers().handlers, ...storage.handlers)
    show()

    await userEvent.upload(uploadInput(), [photoFile('a.jpg', 10), photoFile('b.jpg', 10)])
    const panel = within(await screen.findByRole('region', { name: 'Uploads' }))
    expect(await panel.findByRole('heading', { name: '1 of 2 added, 1 failed' })).toBeInTheDocument()
    expect(panel.getByRole('button', { name: 'Cancel a.jpg' })).toBeInTheDocument()

    await userEvent.click(panel.getByRole('button', { name: 'Try again for a.jpg' }))
    expect(await panel.findByRole('heading', { name: '2 files added' })).toBeInTheDocument()
  })

  it('takes files dropped on the page, and names the refused ones', async () => {
    const upload = mediaUploadHandlers()
    server.use(mediaListHandler().handler, ...upload.handlers)
    show()
    await files()
    const dataTransfer = { types: ['Files'], files: [photoFile('IMG_2041.heic', 10, 'image/heic')] }

    fireEvent.dragEnter(document.body, { dataTransfer })
    expect(screen.getByText('Drop the files to upload them')).toBeInTheDocument()
    fireEvent.drop(document.body, { dataTransfer })

    expect(screen.queryByText('Drop the files to upload them')).not.toBeInTheDocument()
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('1 file was not added')
    expect(alert).toHaveTextContent('IMG_2041.heic: Only JPG, PNG, WebP or MP4')
    expect(upload.links).toEqual([])
  })

  it('shows the notice and turns Upload off when the storage is not set up', async () => {
    const upload = mediaUploadHandlers({ presign: () => apiError(503, 'Not set up') })
    server.use(mediaListHandler().handler, ...upload.handlers)
    show()

    await userEvent.upload(uploadInput(), photoFile('a.jpg', 10))

    expect(await screen.findByText('Uploads are not set up yet')).toBeInTheDocument()
    expect(uploadInput()).toBeDisabled()
  })
})
