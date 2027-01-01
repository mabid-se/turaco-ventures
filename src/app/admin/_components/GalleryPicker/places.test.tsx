import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import type { ReactElement } from 'react'
import { toast } from 'sonner'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import PhotoEditor from '@/app/admin/_components/PhotoEditor'
import RichTextField from '@/app/admin/_components/RichTextField'
import AttractionDialog from '@/app/admin/destinations/[id]/_components/AttractionDialog'
import NewHotel from '@/app/admin/hotels/new/_components/NewHotel'
import DayDialog from '@/app/admin/trips/[id]/_components/DayDialog'
import { hotelDestinationsHandler, hotelVendorsHandler } from '@/test/handlers/admin-hotels'
import { galleryPhoto, mediaListHandler, unusedPhoto } from '@/test/handlers/gallery'
import { fileUrl, photoFile, saveImagesHandler, savedPhotos } from '@/test/handlers/photos'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import { GalleryPickerProvider } from './PickerHost'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:photo', revokeObjectURL: vi.fn() }))
  server.use(mediaListHandler([galleryPhoto(), unusedPhoto()]).handler)
})
afterEach(() => toast.dismiss())
beforeAll(async () => {
  await Promise.all([import('.'), import('@/app/admin/_components/RichTextField/Editor')])
}, 30_000)

const show = (ui: ReactElement) =>
  renderWithQuery(<GalleryPickerProvider role="operations">{ui}</GalleryPickerProvider>)
const picker = () => screen.findByRole('dialog', { name: 'Choose from gallery' })
const fromGallery = () => userEvent.click(screen.getByRole('button', { name: 'Choose from gallery' }))
const pickKumrat = async (kind: 'checkbox' | 'radio', button: string) => {
  const dialog = within(await picker())
  await userEvent.click(await dialog.findByRole(kind, { name: 'River and pines in Kumrat' }))
  await userEvent.click(dialog.getByRole('button', { name: button }))
}

describe('"Choose from gallery" in each place (spec M9-04 AC-9)', () => {
  it('adds the photo to "Edit photos" with its caption, and saves the same address', async () => {
    const saving = saveImagesHandler('trips')
    server.use(saving.handler)
    show(
      <PhotoEditor
        open
        kind="trip"
        itemId="trip-1"
        itemName="Naran"
        images={savedPhotos.slice(0, 1)}
        onOpenChange={vi.fn()}
        onSaved={vi.fn()}
      />,
    )
    await userEvent.type(screen.getByRole('textbox', { name: 'Caption for photo 1' }), '!')

    await fromGallery()
    expect(within(await picker()).getByText('None chosen. Room for 19.')).toBeInTheDocument()
    await pickKumrat('checkbox', 'Add 1 photo')

    expect(screen.getByRole('dialog', { name: 'Edit photos' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Caption for photo 1' })).toHaveValue(`${savedPhotos[0]!.caption}!`)
    expect(screen.getByRole('textbox', { name: 'Caption for photo 2' })).toHaveValue('River and pines in Kumrat')
    await userEvent.click(screen.getByRole('button', { name: 'Save photos' }))
    await waitFor(() => expect(saving.bodies).toHaveLength(1))
    expect(saving.bodies[0]!.images[1]).toEqual({ url: unusedPhoto().url, caption: 'River and pines in Kumrat' })
  })

  it('adds the photo on an Add page, in a dialog of its own', async () => {
    server.use(hotelDestinationsHandler().handler, hotelVendorsHandler().handler)
    show(<NewHotel />)

    await fromGallery()
    await pickKumrat('checkbox', 'Add 1 photo')

    expect(await screen.findByText('1 of 20 photos')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Caption for photo 1' })).toHaveValue('River and pines in Kumrat')
  })

  it('sets the photo of an attraction, keeping what was typed', async () => {
    const onDone = vi.fn()
    show(
      <AttractionDialog
        draft={{ name: 'Kumrat forest', description: 'Pines by the river.', imageUrl: '' } as never}
        destinationName="Kumrat"
        onDone={onDone}
        onClose={vi.fn()}
      />,
    )
    await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), ' walk')

    await fromGallery()
    await pickKumrat('radio', 'Use this photo')
    await userEvent.click(await screen.findByRole('button', { name: 'Done' }))

    await waitFor(() =>
      expect(onDone).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Kumrat forest walk', imageUrl: unusedPhoto().url }),
      ),
    )
  })

  it('puts the photo in a text with its caption as the description', async () => {
    const onDone = vi.fn()
    show(
      <DayDialog
        draft={
          {
            key: 'day-1',
            title: 'To Kumrat',
            details: '<p>The road follows the river.</p>',
            stops: [],
            meals: [],
            overnightPlace: '',
            travelTime: '',
          } as never
        }
        dayNumber={1}
        tripTitle="Kumrat"
        onDone={onDone}
        onClose={vi.fn()}
      />,
    )

    await userEvent.click(await screen.findByRole('button', { name: 'Photo' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Choose from gallery' }))
    await pickKumrat('radio', 'Use this photo')
    const describePhoto = within(await screen.findByRole('dialog', { name: 'Describe this photo' }))
    expect(describePhoto.getByLabelText('Short description')).toHaveValue('River and pines in Kumrat')
    await userEvent.click(describePhoto.getByRole('button', { name: 'Add photo' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))

    await waitFor(() => expect(onDone).toHaveBeenCalled())
    expect((onDone.mock.calls[0]![0] as { details: string }).details).toContain(
      `<img src="${unusedPhoto().url}" alt="River and pines in Kumrat">`,
    )
  })

  it('still counts the 10 photos of a text', async () => {
    const photos = Array.from({ length: 10 }, (_, index) => `<img src="${fileUrl(`${index}.jpg`)}" alt="">`).join('')
    show(<RichTextField label="Description" maxLength={10000} photoKind="trip" value={photos} onChange={vi.fn()} />)

    await userEvent.click(await screen.findByRole('button', { name: 'Photo' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Choose from gallery' }))

    expect(
      within(await picker()).getByText('This list is full: 10 of 10 photos. Remove one first.'),
    ).toBeInTheDocument()
  })

  it('still uploads a photo into a text from the same menu', async () => {
    show(<RichTextField label="Description" maxLength={10000} photoKind="trip" value="" onChange={vi.fn()} />)

    await userEvent.click(await screen.findByRole('button', { name: 'Photo' }))
    expect(await screen.findByRole('menuitem', { name: 'Upload a photo' })).toBeInTheDocument()
    await userEvent.upload(screen.getByLabelText('Choose a photo'), photoFile('lake.jpg'))

    expect(await screen.findByRole('dialog', { name: 'Describe this photo' })).toBeInTheDocument()
  })
})
