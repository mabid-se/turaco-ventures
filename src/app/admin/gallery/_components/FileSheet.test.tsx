import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import type { Role } from '@/lib/auth'
import {
  galleryPhoto,
  galleryVideo,
  mediaCaptionHandler,
  type MediaDetail,
  mediaDetail,
  mediaFileHandler,
  mediaHideHandler,
  mediaRemoveHandler,
  mediaShowHandler,
  mediaUrl,
  unusedPhoto,
} from '@/test/handlers/gallery'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import FileSheet from './FileSheet'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))
afterEach(() => toast.dismiss())

const USES: MediaDetail['uses'] = [
  { kind: 'destination', name: 'Hunza', path: '/admin/destinations/hunza', isArchived: false },
  { kind: 'vehicle', name: 'Toyota Prado', path: '/admin/vehicles/toyota-prado', isArchived: true },
  { kind: 'quotation', name: 'QT-2026-0041', path: '/admin/quotations/QT-2026-0041', isArchived: false },
]

/** Shows the sheet; `state.file` is what the API answers, so a test can change it as a save would. */
const open = (file: MediaDetail, role: Role = 'super_admin') => {
  const state = { file }
  const read = mediaFileHandler(() => HttpResponse.json(state.file))
  server.use(read.handler)
  const onClose = vi.fn()
  renderWithQuery(
    <>
      <FileSheet id={file.id} role={role} onClose={onClose} />
      <Toaster />
    </>,
  )
  return { state, read, onClose }
}
const sheet = () => within(screen.getByRole('dialog', { name: 'File' }))

describe('FileSheet, what it shows (spec M9-04 AC-4)', () => {
  it('shows a photo large with its facts and a link to each page', async () => {
    open(mediaDetail(galleryPhoto({ usedCount: 3 }), USES))

    expect(await sheet().findByRole('img', { name: 'Hunza Valley in autumn' })).toBeInTheDocument()
    expect(sheet().getByText('2.4 MB')).toBeInTheDocument()
    expect(sheet().getByText('January 1st, 2027, 10:12 AM')).toBeInTheDocument()
    expect(sheet().getByText('Usman Tariq')).toBeInTheDocument()
    const used = within(sheet().getByRole('region', { name: 'Used on 3 pages' }))
    expect(used.getByRole('link', { name: 'Hunza Destination' })).toHaveAttribute('href', '/admin/destinations/hunza')
    expect(used.getByRole('link', { name: 'Toyota Prado Vehicle Archived' })).toHaveAttribute(
      'href',
      '/admin/transport/toyota-prado',
    )
    expect(used.getByRole('link', { name: 'QT-2026-0041 Quotation' })).toHaveAttribute(
      'href',
      '/admin/quotations/QT-2026-0041',
    )
  })

  it('plays a video, and says when the uploader is not known', async () => {
    open(mediaDetail(galleryVideo()))

    const video = await sheet().findByLabelText('Video without a caption')
    expect(video).toHaveAttribute('src', mediaUrl('passu.mp4'))
    expect(video).toHaveAttribute('controls')
    expect(sheet().getByText('Not known')).toBeInTheDocument()
    expect(sheet().getByText('No page uses this video.')).toBeInTheDocument()
  })

  it('copies the web address', async () => {
    const user = userEvent.setup()
    open(mediaDetail(unusedPhoto()))

    await user.click(await sheet().findByRole('button', { name: 'Copy address' }))

    expect(await screen.findByText('Address copied')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe(mediaUrl('kumrat.jpg'))
  })

  it('says "File not found" with a way back', async () => {
    server.use(mediaFileHandler(() => apiError(404, 'File not found')).handler)
    const onClose = vi.fn()
    renderWithQuery(<FileSheet id="gone" role="admin" onClose={onClose} />)

    expect(await sheet().findByRole('heading', { name: 'File not found' })).toBeInTheDocument()
    await userEvent.click(sheet().getByRole('button', { name: 'Back to the gallery' }))
    expect(onClose).toHaveBeenCalled()
  })

  it('offers "Try again" when the file does not load', async () => {
    server.use(mediaFileHandler(() => apiError(500, 'Boom')).handler)
    renderWithQuery(<FileSheet id="x" role="admin" onClose={vi.fn()} />)

    expect(await sheet().findByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})

describe('FileSheet, the caption (spec M9-04 AC-5)', () => {
  const saveWith = (state: { file: MediaDetail }) => {
    const save = mediaCaptionHandler(async (request) => {
      const { caption } = (await request.json()) as { caption: string | null }
      state.file = { ...state.file, caption }
      return HttpResponse.json(state.file)
    })
    server.use(save.handler)
    return () => Promise.all(save.requests.map((request) => request.json()))
  }
  const caption = () => sheet().findByRole('textbox', { name: 'Caption' })
  const press = () => userEvent.click(sheet().getByRole('button', { name: 'Save caption' }))

  it('saves a changed caption, trimmed, and an emptied one as none', async () => {
    const bodies = saveWith(open(mediaDetail(unusedPhoto()), 'operations').state)

    await userEvent.clear(await caption())
    await userEvent.type(await caption(), '  Kumrat forest ')
    await press()
    expect(await screen.findByText('Caption saved')).toBeInTheDocument()

    await userEvent.clear(await caption())
    await press()
    await waitFor(async () => expect(await bodies()).toEqual([{ caption: 'Kumrat forest' }, { caption: null }]))
  })

  it('refuses more than 200 characters', async () => {
    const bodies = saveWith(open(mediaDetail(unusedPhoto({ caption: 'a'.repeat(200) }))).state)

    await userEvent.type(await caption(), 'b')
    await press()

    expect(await sheet().findByText('Use at most 200 characters.')).toBeInTheDocument()
    expect(await bodies()).toEqual([])
  })

  it('says when the caption was not saved', async () => {
    open(mediaDetail(unusedPhoto()))
    server.use(mediaCaptionHandler(() => apiError(500, 'Boom')).handler)

    await caption()
    await press()

    expect(await sheet().findByRole('alert')).toBeInTheDocument()
  })
})

describe('FileSheet, hide and show (spec M9-04 AC-6)', () => {
  it('hides a file, then shows it again', async () => {
    const { state } = open(mediaDetail(unusedPhoto()), 'admin')
    const set = (hidden: boolean) => () => {
      state.file = { ...state.file, hidden }
      return HttpResponse.json(state.file)
    }
    server.use(mediaHideHandler(set(true)).handler, mediaShowHandler(set(false)).handler)

    await userEvent.click(await sheet().findByRole('button', { name: 'Hide' }))
    expect(await screen.findByText('File hidden')).toBeInTheDocument()

    await userEvent.click(await sheet().findByRole('button', { name: 'Show again' }))
    expect(await screen.findByText('File shown again')).toBeInTheDocument()
    expect(await sheet().findByRole('button', { name: 'Hide' })).toBeInTheDocument()
  })

  it('offers an admin no removing, and operations neither', async () => {
    open(mediaDetail(unusedPhoto()), 'admin')
    expect(await sheet().findByRole('button', { name: 'Hide' })).toBeInTheDocument()
    expect(sheet().queryByRole('button', { name: 'Remove for good' })).not.toBeInTheDocument()
  })

  it('offers operations neither hiding nor removing', async () => {
    open(mediaDetail(unusedPhoto()), 'operations')
    expect(await sheet().findByRole('button', { name: 'Save caption' })).toBeInTheDocument()
    expect(sheet().queryByRole('button', { name: /Hide|Remove for good/ })).not.toBeInTheDocument()
  })
})

describe('FileSheet, removing for good (spec M9-04 AC-7, AC-8)', () => {
  const ask = async () => userEvent.click(await sheet().findByRole('button', { name: 'Remove for good' }))
  const yes = () => userEvent.click(sheet().getByRole('button', { name: 'Yes, remove it' }))

  it('asks first, and "Keep it" changes nothing', async () => {
    const remove = mediaRemoveHandler()
    server.use(remove.handler)
    open(mediaDetail(unusedPhoto()))

    await ask()
    const question = within(sheet().getByRole('group', { name: 'Remove River and pines in Kumrat for good?' }))
    expect(
      question.getByText('This cannot be undone. Copied addresses of this photo stop working.'),
    ).toBeInTheDocument()
    expect(question.getByRole('button', { name: 'Keep it' })).toHaveFocus()
    await userEvent.click(question.getByRole('button', { name: 'Keep it' }))

    expect(sheet().getByRole('button', { name: 'Remove for good' })).toBeEnabled()
    expect(remove.requests).toHaveLength(0)
  })

  it('removes once, closes and says so', async () => {
    const answer = holdAnswer()
    const remove = mediaRemoveHandler(async () => {
      await answer.held
      return new HttpResponse(null, { status: 204 })
    })
    server.use(remove.handler)
    const { onClose, read } = open(mediaDetail(unusedPhoto()))

    await ask()
    await yes()
    expect(await sheet().findByRole('button', { name: 'Removing' })).toBeDisabled()
    answer.release()

    expect(await screen.findByText('File removed')).toBeInTheDocument()
    expect(onClose).toHaveBeenCalled()
    expect(remove.requests).toHaveLength(1)
    // The removed file is not asked for again: it would answer 404.
    expect(read.requests).toHaveLength(1)
  })

  it('is off for a file in use, and says why', async () => {
    open(mediaDetail(galleryPhoto({ usedCount: 1 }), USES.slice(0, 1)))

    const button = await sheet().findByRole('button', { name: 'Remove for good' })
    expect(button).toBeDisabled()
    expect(button).toHaveAccessibleDescription('A page uses it, so it cannot be removed. Take it off that page first.')
  })

  it.each([
    [409, 'This file is used on: Hunza'],
    [503, 'The file was not removed. Try again later'],
  ])('shows the message of a %i and keeps the file', async (status, message) => {
    server.use(mediaRemoveHandler(() => apiError(status, message)).handler)
    const { onClose } = open(mediaDetail(unusedPhoto()))

    await ask()
    await yes()

    const alert = await sheet().findByRole('alert')
    expect(alert).toHaveTextContent('Nothing was removed')
    expect(alert).toHaveTextContent(message)
    expect(onClose).not.toHaveBeenCalled()
    await userEvent.click(sheet().getByRole('button', { name: 'Back' }))
    expect(await sheet().findByRole('button', { name: 'Remove for good' })).toBeInTheDocument()
  })
})
