import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { naranDetail } from '@/test/handlers/destinations'

import PhotoGallery from './PhotoGallery'

const NAME = 'Naran & Kaghan Valley'

describe('PhotoGallery (spec M1-03 AC-5, M1-04 AC-5)', () => {
  it('names each tile and shows four tiles at most', () => {
    render(<PhotoGallery name={NAME} images={naranDetail.images} />)

    const gallery = screen.getByRole('region', { name: 'Photos' })
    expect(
      within(gallery)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual([
      'Open photo 1 of 5: Saif-ul-Malook Lake',
      'Open photo 2 of 5: Babusar Top',
      'Open photo 3 of 5: Naran & Kaghan Valley, photo 3 of 5',
      'Open photo 4 of 5: Upper Kaghan',
    ])
  })

  it('shows the rest count on the last tile of each layout', () => {
    render(<PhotoGallery name={NAME} images={naranDetail.images} />)

    expect(screen.getByText('+2')).toBeInTheDocument()
    expect(screen.getByText('+1')).toBeInTheDocument()
    expect(screen.getAllByText('Show all photos')).toHaveLength(2)
  })

  it('shows no rest count when every photo has a tile', () => {
    render(<PhotoGallery name={NAME} images={naranDetail.images.slice(0, 3)} />)

    expect(screen.queryByText('Show all photos')).not.toBeInTheDocument()
  })

  it('opens the viewer at the chosen photo', async () => {
    const user = userEvent.setup()
    render(<PhotoGallery name={NAME} images={naranDetail.images} />)

    await user.click(screen.getByRole('button', { name: 'Open photo 2 of 5: Babusar Top' }))

    const viewer = screen.getByRole('dialog', { name: `Photos of ${NAME}` })
    expect(within(viewer).getByText('2 / 5')).toBeInTheDocument()
    expect(within(viewer).getByRole('img', { name: 'Babusar Top' })).toBeInTheDocument()
  })

  it('hides the gallery without photos', () => {
    render(<PhotoGallery name={NAME} images={[]} />)

    expect(screen.queryByRole('region', { name: 'Photos' })).not.toBeInTheDocument()
  })
})
