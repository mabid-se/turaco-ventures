import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { photoFile, savedPhotos } from '@/test/handlers/photos'

import PhotoList, { type PhotoListProps } from '.'

const photos = savedPhotos.map((photo) => ({ key: photo.id, url: photo.url, caption: photo.caption ?? '' }))
const keyOf = (n: number) => photos[n - 1]!.key

function renderList(props: Partial<PhotoListProps> = {}) {
  const actions = {
    pick: vi.fn(),
    caption: vi.fn(),
    cover: vi.fn(),
    move: vi.fn(),
    remove: vi.fn(),
    cancelUpload: vi.fn(),
    retryUpload: vi.fn(),
    removeUpload: vi.fn(),
  }
  render(
    <PhotoList
      itemName="Naran"
      itemNoun="destination"
      photos={photos}
      uploads={[]}
      rejected={[]}
      actions={actions}
      {...props}
    />,
  )
  return { actions }
}

const rows = () => within(screen.getByRole('list', { name: 'Photos, in order' })).getAllByRole('listitem')

describe('PhotoList (spec M3-01)', () => {
  it('shows the count and one row per photo in order, the first as the cover (AC-1)', () => {
    renderList()

    expect(screen.getByText('5 of 20 photos')).toBeInTheDocument()
    expect(rows()).toHaveLength(5)
    const first = within(rows()[0]!)
    expect(first.getByRole('button', { name: 'Enlarge photo 1' })).toBeInTheDocument()
    expect(first.getByRole('textbox', { name: 'Caption for photo 1' })).toHaveValue(
      'Saif-ul-Malook Lake under Malika Parbat',
    )
    expect(first.getByText('Cover')).toBeInTheDocument()
    expect(first.queryByRole('button', { name: /as the cover/ })).not.toBeInTheDocument()
    expect(first.getByRole('button', { name: 'Move photo 1 up' })).toBeDisabled()
    expect(first.getByRole('button', { name: 'Move photo 1 down' })).toBeEnabled()
    expect(first.getByRole('button', { name: 'Remove photo 1' })).toBeEnabled()
    const last = within(rows()[4]!)
    expect(last.getByRole('button', { name: 'Set photo 5 as the cover' })).toBeInTheDocument()
    expect(last.queryByText('Cover')).not.toBeInTheDocument()
    expect(last.getByRole('button', { name: 'Move photo 5 down' })).toBeDisabled()
    expect(last.getByRole('textbox', { name: 'Caption for photo 5' })).toHaveAttribute(
      'placeholder',
      'Caption: what is in the photo?',
    )
    expect(last.getByRole('textbox', { name: 'Caption for photo 5' })).toHaveAttribute('maxLength', '200')
  })

  it('passes cover, move, remove and caption changes on with the photo (AC-6)', async () => {
    const { actions } = renderList()

    await userEvent.click(screen.getByRole('button', { name: 'Set photo 3 as the cover' }))
    await userEvent.click(screen.getByRole('button', { name: 'Move photo 2 down' }))
    await userEvent.click(screen.getByRole('button', { name: 'Move photo 4 up' }))
    await userEvent.click(screen.getByRole('button', { name: 'Remove photo 5' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Caption for photo 5' }), { target: { value: 'Babusar Top' } })

    expect(actions.cover).toHaveBeenCalledWith(keyOf(3))
    expect(actions.move).toHaveBeenNthCalledWith(1, keyOf(2), 1)
    expect(actions.move).toHaveBeenNthCalledWith(2, keyOf(4), -1)
    expect(actions.remove).toHaveBeenCalledWith(keyOf(5))
    expect(actions.caption).toHaveBeenCalledWith(keyOf(5), 'Babusar Top')
  })

  it('shows a running upload with its name, progress and Cancel (AC-2)', async () => {
    const { actions } = renderList({ uploads: [{ key: 'u1', name: 'kunhar-river.jpg', percent: 62, failed: false }] })

    const row = within(rows()[5]!)
    expect(row.getByText('kunhar-river.jpg')).toBeInTheDocument()
    expect(row.getByText('62%')).toBeInTheDocument()
    expect(row.getByRole('progressbar', { name: 'Uploading kunhar-river.jpg' })).toHaveValue(62)
    await userEvent.click(row.getByRole('button', { name: 'Cancel kunhar-river.jpg' }))
    expect(actions.cancelUpload).toHaveBeenCalledWith('u1')
  })

  it('shows a failed upload with Try again and Remove (AC-4)', async () => {
    const { actions } = renderList({ uploads: [{ key: 'u1', name: 'kunhar-river.jpg', percent: 40, failed: true }] })

    const row = within(rows()[5]!)
    expect(row.getByText('Upload failed')).toBeInTheDocument()
    expect(row.queryByRole('progressbar')).not.toBeInTheDocument()
    await userEvent.click(row.getByRole('button', { name: 'Try again for kunhar-river.jpg' }))
    await userEvent.click(row.getByRole('button', { name: 'Remove kunhar-river.jpg' }))
    expect(actions.retryUpload).toHaveBeenCalledWith('u1')
    expect(actions.removeUpload).toHaveBeenCalledWith('u1')
  })

  it('passes picked and dropped files on (AC-2)', async () => {
    const { actions } = renderList()
    const file = photoFile()

    await userEvent.upload(screen.getByLabelText('Choose photos'), file)
    fireEvent.drop(screen.getByRole('group', { name: 'Add photos' }), { dataTransfer: { files: [file] } })

    expect(actions.pick).toHaveBeenNthCalledWith(1, [file])
    expect(actions.pick).toHaveBeenNthCalledWith(2, [file])
  })

  it('lists each file that was not added with its reason (AC-3)', () => {
    renderList({
      rejected: [
        { name: 'IMG_2041.heic', reason: 'Only JPG, PNG or WebP' },
        { name: 'lake-panorama.jpg', reason: 'Each photo must be 5 MB or less' },
      ],
    })

    const alert = screen.getByRole('alert')
    expect(within(alert).getByText('2 photos were not added')).toBeInTheDocument()
    expect(
      within(alert)
        .getAllByRole('listitem')
        .map((line) => line.textContent),
    ).toEqual(['IMG_2041.heic: Only JPG, PNG or WebP', 'lake-panorama.jpg: Each photo must be 5 MB or less'])
  })

  it('says "1 photo was not added" for one file (AC-3)', () => {
    renderList({ rejected: [{ name: 'x.jpg', reason: 'Only 20 photos fit' }] })

    expect(screen.getByText('1 photo was not added')).toBeInTheDocument()
  })

  it('turns picking and dropping off when uploads are not set up, and keeps the photos editable (AC-5)', () => {
    const { actions } = renderList({ notSetUp: true })

    const alert = screen.getByRole('alert')
    expect(within(alert).getByText('Uploads are not set up yet')).toBeInTheDocument()
    expect(
      within(alert).getByText(
        'Photos cannot be added until the storage settings are finished. The photos already here are safe.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Choose photos')).toBeDisabled()
    fireEvent.drop(screen.getByRole('group', { name: 'Add photos' }), { dataTransfer: { files: [photoFile()] } })
    expect(actions.pick).not.toHaveBeenCalled()
    expect(screen.getByRole('textbox', { name: 'Caption for photo 1' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Remove photo 1' })).toBeEnabled()
  })

  it('shows the hint for the kind when there are no photos', () => {
    renderList({ photos: [], itemNoun: 'hotel' })

    expect(screen.getByText('No photos yet. Add at least one: the cover shows on the hotel card.')).toBeInTheDocument()
    expect(screen.queryByText(/of 20 photos/)).not.toBeInTheDocument()
  })

  it('opens the viewer at the photo with its number, caption and Cover (AC-10)', async () => {
    renderList()
    const caption = () => within(screen.getByRole('dialog', { name: 'Photos of Naran' })).getByRole('figure')

    await userEvent.click(screen.getByRole('button', { name: 'Enlarge photo 3' }))
    expect(caption()).toHaveTextContent('3 / 5 · Lulusar Lake on the way to Babusar Top')

    await userEvent.click(screen.getByRole('button', { name: 'Next photo' }))
    await userEvent.click(screen.getByRole('button', { name: 'Next photo' }))
    expect(caption()).toHaveTextContent('5 / 5 · No caption yet')

    await userEvent.click(screen.getByRole('button', { name: 'Next photo' }))
    expect(caption()).toHaveTextContent('1 / 5 · Saif-ul-Malook Lake under Malika Parbat · Cover')
  })
})
