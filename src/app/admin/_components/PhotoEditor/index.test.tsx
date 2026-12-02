import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import {
  fileUrl,
  photoFile,
  presignHandler,
  saveImagesHandler,
  savedPhotos,
  storageHandlers,
} from '@/test/handlers/photos'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import PhotoEditor, { type PhotoKind } from '.'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

type Answer = (request: Request) => Response | Promise<Response>
type Setup = { kind?: PhotoKind; save?: Answer; presign?: Answer; storage?: Answer }

const ITEM_ID = '4a5b6c7d-8e9f-4a0b-9c1d-2e3f4a5b6c7d'

function renderEditor({ kind = 'destination', save, presign, storage }: Setup = {}) {
  const saving = saveImagesHandler(`${kind}s`, save)
  const link = presignHandler(presign)
  const bucket = storageHandlers(storage)
  server.use(saving.handler, link.handler, ...bucket.handlers)
  const onOpenChange = vi.fn()
  const onSaved = vi.fn()
  renderWithQuery(
    <>
      <PhotoEditor
        open
        kind={kind}
        itemId={ITEM_ID}
        itemName="Naran"
        images={savedPhotos}
        onOpenChange={onOpenChange}
        onSaved={onSaved}
      />
      <Toaster />
    </>,
  )
  return { saving, bucket, onOpenChange, onSaved }
}

const editor = () => screen.getByRole('dialog', { name: 'Edit photos' })
const saveButton = () => within(editor()).getByRole('button', { name: /^(Save photos|Saving)$/ })
const caption = (n: number) => within(editor()).getByRole('textbox', { name: `Caption for photo ${n}` })
const typeCaption = (n: number, value: string) => fireEvent.change(caption(n), { target: { value } })
const pick = (...files: File[]) => userEvent.upload(within(editor()).getByLabelText('Choose photos'), files)

describe('PhotoEditor (spec M3-01)', () => {
  it('says "No changes yet" with Save off, and "You have unsaved changes" after a change (AC-7)', () => {
    renderEditor()

    expect(within(editor()).getByText('5 of 20 photos')).toBeInTheDocument()
    expect(within(editor()).getByText('No changes yet')).toBeInTheDocument()
    expect(saveButton()).toBeDisabled()

    typeCaption(5, 'Babusar Top')
    expect(within(editor()).getByText('You have unsaved changes')).toBeInTheDocument()
    expect(saveButton()).toBeEnabled()

    typeCaption(5, '')
    expect(within(editor()).getByText('No changes yet')).toBeInTheDocument()
  })

  it('waits for running uploads, then adds the photo at the end (AC-2, AC-7)', async () => {
    const answer = holdAnswer()
    renderEditor({
      storage: async () => {
        await answer.held
        return new HttpResponse(null, { status: 200, headers: { 'Access-Control-Allow-Origin': '*' } })
      },
    })

    await pick(photoFile())
    expect(within(editor()).getByRole('progressbar', { name: 'Uploading kunhar-river.jpg' })).toBeInTheDocument()
    expect(within(editor()).getByText('Wait for the uploads to finish')).toBeInTheDocument()
    expect(saveButton()).toBeDisabled()

    answer.release()
    expect(await within(editor()).findByText('6 of 20 photos')).toBeInTheDocument()
    expect(within(editor()).queryByRole('progressbar')).not.toBeInTheDocument()
    expect(caption(6)).toHaveValue('')
    expect(within(editor()).getByText('You have unsaved changes')).toBeInTheDocument()
  })

  it('moves a photo to the top as the cover, and moves and removes rows (AC-6)', async () => {
    renderEditor()

    await userEvent.click(within(editor()).getByRole('button', { name: 'Set photo 3 as the cover' }))
    expect(caption(1)).toHaveValue('Lulusar Lake on the way to Babusar Top')
    expect(caption(2)).toHaveValue('Saif-ul-Malook Lake under Malika Parbat')

    await userEvent.click(within(editor()).getByRole('button', { name: 'Move photo 4 down' }))
    expect(caption(4)).toHaveValue('')
    expect(caption(5)).toHaveValue('Jeep track to the lake')

    await userEvent.click(within(editor()).getByRole('button', { name: 'Remove photo 1' }))
    expect(within(editor()).getByText('4 of 20 photos')).toBeInTheDocument()
    expect(caption(1)).toHaveValue('Saif-ul-Malook Lake under Malika Parbat')
  })

  it('sends the whole list in order with trimmed captions once, then confirms and closes (AC-8)', async () => {
    const answer = holdAnswer()
    const { saving, onOpenChange, onSaved } = renderEditor({
      save: async (request) => {
        await answer.held
        const body = (await request.json()) as { images: { url: string; caption: string | null }[] }
        return HttpResponse.json({
          data: body.images.map((image, i) => ({ ...savedPhotos[0]!, ...image, sortOrder: i })),
        })
      },
    })

    await userEvent.click(within(editor()).getByRole('button', { name: 'Set photo 3 as the cover' }))
    typeCaption(2, '  The lake at dawn  ')
    typeCaption(3, '   ')
    await pick(photoFile())
    await within(editor()).findByText('6 of 20 photos')
    await userEvent.dblClick(saveButton())

    expect(saveButton()).toHaveTextContent('Saving')
    expect(saveButton()).toBeDisabled()
    answer.release()
    expect(await screen.findByText('Photos saved')).toBeInTheDocument()
    expect(screen.getByText('The first photo is the cover.')).toBeInTheDocument()
    expect(saving.bodies).toHaveLength(1)
    const ids = savedPhotos.map(({ id, url }) => ({ id, url }))
    expect(saving.bodies[0]!.images).toEqual([
      { ...ids[2], caption: 'Lulusar Lake on the way to Babusar Top' },
      { ...ids[0], caption: 'The lake at dawn' },
      { ...ids[1], caption: null },
      { ...ids[3], caption: 'Jeep track to the lake' },
      { ...ids[4], caption: null },
      { url: fileUrl(), caption: null },
    ])
    expect(onSaved).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ url: fileUrl() })]))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('saves to the route of the kind (AC-8, Q1)', async () => {
    const { saving } = renderEditor({ kind: 'vehicle' })

    await userEvent.click(within(editor()).getByRole('button', { name: 'Remove photo 5' }))
    await userEvent.click(saveButton())

    await waitFor(() => expect(saving.bodies).toHaveLength(1))
    expect(saving.bodies[0]!.images).toHaveLength(4)
  })

  it("keeps the editor open with the changes and the API's message when the save fails (AC-9)", async () => {
    const { onOpenChange } = renderEditor({ save: () => apiError(400, 'Each photo needs a valid address') })

    typeCaption(5, 'Babusar Top')
    await userEvent.click(saveButton())

    expect(await within(editor()).findByRole('alert')).toHaveTextContent('Each photo needs a valid address')
    expect(caption(5)).toHaveValue('Babusar Top')
    expect(saveButton()).toBeEnabled()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('says the server could not be reached when the network fails (AC-9)', async () => {
    renderEditor({ save: () => HttpResponse.error() })

    typeCaption(5, 'Babusar Top')
    await userEvent.click(saveButton())

    expect(await within(editor()).findByRole('alert')).toHaveTextContent(
      'We could not reach the server. Please try again in a minute.',
    )
  })

  it('turns adding off when uploads are not set up, and keeps the photos editable (AC-5)', async () => {
    renderEditor({ presign: () => apiError(503, 'Uploads are not set up') })

    await pick(photoFile())

    expect(await within(editor()).findByText('Uploads are not set up yet')).toBeInTheDocument()
    expect(within(editor()).getByLabelText('Choose photos')).toBeDisabled()
    typeCaption(1, 'Saif-ul-Malook Lake')
    expect(saveButton()).toBeEnabled()
  })

  it("shows the API's message when a link is refused with 403", async () => {
    renderEditor({ presign: () => apiError(403, 'You do not have permission to do this') })

    await pick(photoFile())

    expect(await within(editor()).findByText('You do not have permission to do this')).toBeInTheDocument()
    expect(within(editor()).getByText('Upload failed')).toBeInTheDocument()
  })

  it('closes at once without changes (AC-12)', async () => {
    const { onOpenChange } = renderEditor()

    await userEvent.click(within(editor()).getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('asks before closing with changes: Keep editing keeps them, Discard closes (AC-12)', async () => {
    const { onOpenChange } = renderEditor()
    typeCaption(5, 'Babusar Top')

    await userEvent.click(within(editor()).getByRole('button', { name: 'Close' }))
    const ask = screen.getByRole('alertdialog', { name: 'Discard your changes?' })
    expect(ask).toHaveAccessibleDescription('The photos you added and your other changes will be lost.')
    await userEvent.click(within(ask).getByRole('button', { name: 'Keep editing' }))
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(caption(5)).toHaveValue('Babusar Top')

    await userEvent.keyboard('{Escape}')
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Discard' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('asks before closing while an upload runs (AC-12)', async () => {
    const answer = holdAnswer()
    const { onOpenChange } = renderEditor({
      storage: async () => {
        await answer.held
        return new HttpResponse(null, { status: 200, headers: { 'Access-Control-Allow-Origin': '*' } })
      },
    })

    await pick(photoFile())
    await userEvent.click(within(editor()).getByRole('button', { name: 'Close' }))

    expect(screen.getByRole('alertdialog', { name: 'Discard your changes?' })).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()
    answer.release()
  })
})
