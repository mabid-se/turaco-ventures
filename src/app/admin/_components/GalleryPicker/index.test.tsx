import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import { Dialog, DialogTitle } from '@/app/_components/ui/dialog'
import type { Role } from '@/lib/auth'
import { galleryPhoto, mediaListAnswer, mediaListHandler, queriesOf, unusedPhoto } from '@/test/handlers/gallery'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import GalleryButton, { type GalleryButtonProps } from './GalleryButton'
import { GalleryPickerProvider, PickerDialogContent } from './PickerHost'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))
beforeAll(() => import('.'), 30_000)

const PHOTOS = [galleryPhoto(), unusedPhoto()]
const LIST: Omit<GalleryButtonProps, 'onPick'> = {
  place: 'Naran',
  backLabel: 'Back to Edit photos',
  added: [],
  room: 16,
  limit: 20,
}

const show = (props: Partial<GalleryButtonProps> = {}, role: Role = 'operations') => {
  const onPick = vi.fn()
  renderWithQuery(
    <GalleryPickerProvider role={role}>
      <GalleryButton {...LIST} onPick={onPick} {...props} />
    </GalleryPickerProvider>,
  )
  return onPick
}
const choose = () => userEvent.click(screen.getByRole('button', { name: 'Choose from gallery' }))
const picker = () => screen.findByRole('dialog', { name: 'Choose from gallery' })

describe('the gallery picker, a list of photos (spec M9-04 AC-9)', () => {
  it('asks for photos only, never hidden files, and hands over the picked ones in order', async () => {
    const list = mediaListHandler(PHOTOS)
    server.use(list.handler)
    const onPick = show()

    await choose()
    const dialog = within(await picker())
    expect(dialog.getByText('None chosen. Room for 16.')).toBeInTheDocument()
    expect(dialog.getByRole('button', { name: 'Add photos' })).toBeDisabled()
    await userEvent.click(await dialog.findByRole('checkbox', { name: 'River and pines in Kumrat' }))
    await userEvent.click(dialog.getByRole('checkbox', { name: 'Hunza Valley in autumn' }))
    expect(dialog.getByText('2 chosen. Room for 14 more.')).toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: 'Add 2 photos' }))

    expect(onPick).toHaveBeenCalledWith([PHOTOS[1], PHOTOS[0]])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(queriesOf(list.requests)).toEqual(['page=1&type=photo'])
  })

  it('searches, and keeps what was picked', async () => {
    const list = mediaListHandler(PHOTOS)
    server.use(list.handler)
    show()

    await choose()
    const dialog = within(await picker())
    await userEvent.click(await dialog.findByRole('checkbox', { name: 'Hunza Valley in autumn' }))
    await userEvent.type(dialog.getByRole('searchbox', { name: 'Search the photos' }), 'Kumrat{Enter}')

    await waitFor(() =>
      expect(queriesOf(list.requests)).toEqual(['page=1&type=photo', 'page=1&search=Kumrat&type=photo']),
    )
    expect(dialog.getByText('1 chosen. Room for 15 more.')).toBeInTheDocument()
  })

  it('marks a photo that is already in the list, and stops at the room left', async () => {
    server.use(
      mediaListHandler([...PHOTOS, unusedPhoto({ id: 'third', url: 'https://x.test/third.jpg', caption: 'Third' })])
        .handler,
    )
    show({ added: [galleryPhoto().url], room: 1 })

    await choose()
    const dialog = within(await picker())
    expect(await dialog.findByRole('checkbox', { name: 'Already added Hunza Valley in autumn' })).toBeDisabled()
    await userEvent.click(dialog.getByRole('checkbox', { name: 'River and pines in Kumrat' }))
    expect(dialog.getByRole('checkbox', { name: 'Third' })).toBeDisabled()
    expect(dialog.getByRole('button', { name: 'Add 1 photo' })).toBeEnabled()
  })

  it('says the list is full', async () => {
    server.use(mediaListHandler(PHOTOS).handler)
    show({ room: 0 })

    await choose()
    const dialog = within(await picker())
    expect(dialog.getByText('This list is full: 20 of 20 photos. Remove one first.')).toBeInTheDocument()
    expect(await dialog.findByRole('checkbox', { name: 'Hunza Valley in autumn' })).toBeDisabled()
  })

  it('says when there is no photo, no match, or the list failed', async () => {
    server.use(mediaListHandler([]).handler)
    show()
    await choose()
    const dialog = within(await picker())
    expect(await dialog.findByRole('heading', { name: 'No photos yet' })).toBeInTheDocument()

    await userEvent.type(dialog.getByRole('searchbox'), 'zzz{Enter}')
    expect(await dialog.findByRole('heading', { name: 'No photos match' })).toBeInTheDocument()

    server.use(mediaListAnswer(() => apiError(500, 'Boom')).handler)
    await userEvent.type(dialog.getByRole('searchbox'), 'y{Enter}')
    expect(await dialog.findByText('We could not load the photos')).toBeInTheDocument()
  })
})

describe('the gallery picker, one photo (spec M9-04 AC-9)', () => {
  it('takes one photo', async () => {
    server.use(mediaListHandler(PHOTOS).handler)
    const onPick = show({ single: true })

    await choose()
    const dialog = within(await picker())
    expect(dialog.getByText('Choose one photo.')).toBeInTheDocument()
    await userEvent.click(await dialog.findByRole('radio', { name: 'Hunza Valley in autumn' }))
    await userEvent.click(dialog.getByRole('radio', { name: 'River and pines in Kumrat' }))
    await userEvent.click(dialog.getByRole('button', { name: 'Use this photo' }))

    expect(onPick).toHaveBeenCalledWith([PHOTOS[1]])
  })
})

describe('the gallery picker in an open dialog (spec M9-04 Decisions)', () => {
  const InDialog = ({ onClose }: { onClose: () => void }) => {
    const [name, setName] = useState('')
    return (
      <GalleryPickerProvider role="admin">
        <Dialog open onOpenChange={onClose}>
          <PickerDialogContent aria-describedby={undefined}>
            <DialogTitle>Attraction</DialogTitle>
            <input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
            <GalleryButton {...LIST} backLabel="Back to the attraction" onPick={vi.fn()} />
          </PickerDialogContent>
        </Dialog>
      </GalleryPickerProvider>
    )
  }

  it("takes the dialog's place; Back and Escape return with nothing lost", async () => {
    server.use(mediaListHandler(PHOTOS).handler)
    const onClose = vi.fn()
    renderWithQuery(<InDialog onClose={onClose} />)
    await userEvent.type(screen.getByLabelText('Name'), 'Lake')

    await choose()
    const dialog = within(await picker())
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    await userEvent.click(dialog.getByRole('button', { name: 'Back to the attraction' }))
    expect(screen.getByRole('dialog', { name: 'Attraction' })).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('Lake')
    expect(screen.getByRole('button', { name: 'Choose from gallery' })).toHaveFocus()

    await choose()
    await picker()
    await userEvent.keyboard('{Escape}')
    expect(screen.getByRole('dialog', { name: 'Attraction' })).toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
  })
})

describe('the gallery picker by role (spec M9-04 AC-10)', () => {
  it('offers nothing to a role without the gallery', () => {
    show({}, 'sales')

    expect(screen.queryByRole('button', { name: 'Choose from gallery' })).not.toBeInTheDocument()
  })
})
