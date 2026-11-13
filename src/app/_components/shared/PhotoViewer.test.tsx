import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import PhotoViewer, { type ViewerPhoto } from './PhotoViewer'

const PHOTOS = 'https://turacoventures.vercel.app/images/web'
const photos: ViewerPhoto[] = [
  { url: `${PHOTOS}/slide-naran.jpg`, alt: 'Saif-ul-Malook Lake', caption: 'Saif-ul-Malook Lake' },
  { url: `${PHOTOS}/trip-naran.jpg`, alt: 'Naran, photo 2 of 3', caption: null },
  { url: `${PHOTOS}/dest-naran.jpg`, alt: 'Upper Kaghan', caption: 'Upper Kaghan' },
]

/** A page with one opener button, like a gallery tile. */
const Harness = ({ start = 0 }: { start?: number }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  return (
    <>
      <button type="button" onClick={() => setOpenIndex(start)}>
        Open photos
      </button>
      <PhotoViewer
        label="Photos of Naran"
        title="Naran"
        photos={photos}
        openIndex={openIndex}
        onClose={() => setOpenIndex(null)}
      />
    </>
  )
}

async function openViewer(start?: number) {
  const user = userEvent.setup()
  render(<Harness start={start} />)
  await user.click(screen.getByRole('button', { name: 'Open photos' }))
  return { user, dialog: screen.getByRole('dialog', { name: 'Photos of Naran' }) }
}

describe('PhotoViewer (spec M1-03 AC-9)', () => {
  it('is closed until opened', () => {
    render(<Harness />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens at the chosen photo with its caption line', async () => {
    const { dialog } = await openViewer(2)

    expect(within(dialog).getByRole('img', { name: 'Upper Kaghan' })).toBeInTheDocument()
    expect(within(dialog).getByText('3 / 3')).toBeInTheDocument()
    expect(within(dialog).getByText(/· Upper Kaghan/)).toBeInTheDocument()
    expect(within(dialog).getByText('Naran')).toBeInTheDocument()
  })

  it('steps with the buttons and the arrow keys, round the ends', async () => {
    const { user, dialog } = await openViewer()

    await user.click(within(dialog).getByRole('button', { name: 'Next photo' }))
    expect(within(dialog).getByRole('img', { name: 'Naran, photo 2 of 3' })).toBeInTheDocument()
    expect(within(dialog).getByText('2 / 3')).toBeInTheDocument()

    await user.keyboard('{ArrowRight}')
    expect(within(dialog).getByText('3 / 3')).toBeInTheDocument()
    await user.keyboard('{ArrowRight}')
    expect(within(dialog).getByText('1 / 3')).toBeInTheDocument()
    await user.keyboard('{ArrowLeft}')
    expect(within(dialog).getByText('3 / 3')).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Previous photo' }))
    expect(within(dialog).getByText('2 / 3')).toBeInTheDocument()
  })

  it('jumps to a photo from the thumbnails and marks the current one', async () => {
    const { user, dialog } = await openViewer()

    await user.click(within(dialog).getByRole('button', { name: 'Photo 3: Upper Kaghan' }))

    expect(within(dialog).getByText('3 / 3')).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Photo 3: Upper Kaghan' })).toHaveAttribute(
      'aria-current',
      'true',
    )
    expect(within(dialog).getByRole('button', { name: 'Photo 2: Naran, photo 2 of 3' })).toHaveAttribute(
      'aria-current',
      'false',
    )
  })

  it('closes with Escape and returns focus to the opener', async () => {
    const { user } = await openViewer()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open photos' })).toHaveFocus()
  })

  it('closes with Close photos', async () => {
    const { user, dialog } = await openViewer()

    await user.click(within(dialog).getByRole('button', { name: 'Close photos' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
