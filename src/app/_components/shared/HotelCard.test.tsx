import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { naranHotels } from '@/test/handlers/destinations'

import HotelCard from './HotelCard'

const riverside = naranHotels[0]!
const batakundi = naranHotels[1]!
const QUOTE = '/request-quote?need=hotel&destination=naran-kaghan-valley&hotel=3e4f5a6b'

function showCard(hotel = riverside) {
  render(<HotelCard hotel={hotel} quoteHref={QUOTE} />)
  return userEvent.setup()
}

const photos = () => screen.getByRole('region', { name: `Photos of ${riverside.name}` })

describe('HotelCard (spec M1-03 AC-9)', () => {
  it('shows the name, address, destination and up to three amenities', () => {
    showCard()

    expect(screen.getByRole('heading', { level: 3, name: 'Riverside Hotel' })).toBeInTheDocument()
    expect(screen.getByText('Naran bazaar, beside the Kunhar River')).toBeInTheDocument()
    expect(screen.getByText('Naran & Kaghan Valley')).toBeInTheDocument()
    const facts = screen.getByRole('list', { name: 'Facts' })
    expect(
      within(facts)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Family rooms', 'Heaters', 'Parking'])
  })

  it('steps through photos and updates the counter', async () => {
    const user = showCard()

    expect(within(photos()).getByText('1 / 4')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next photo of Riverside Hotel' }))
    expect(within(photos()).getByText('2 / 4')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Previous photo of Riverside Hotel' }))
    expect(within(photos()).getByText('1 / 4')).toBeInTheDocument()
  })

  it('uses the caption or a numbered alt text', () => {
    showCard()

    expect(within(photos()).getByRole('img', { name: 'A timber hotel in falling snow' })).toBeInTheDocument()
    expect(within(photos()).getByRole('img', { name: 'Riverside Hotel, photo 3 of 4' })).toBeInTheDocument()
  })

  it('hides the controls with one photo', () => {
    showCard(batakundi)

    expect(screen.queryByRole('button', { name: /Next photo/ })).not.toBeInTheDocument()
    expect(screen.queryByText('1 / 1')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'View all 1 photos of Batakundi Camp Resort' })).toBeInTheDocument()
  })

  it('shows the neutral block and no photo buttons without photos', () => {
    showCard({ ...batakundi, images: [] })

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /photos of/ })).not.toBeInTheDocument()
  })

  it('shows the price or Price on request', () => {
    const { unmount } = render(<HotelCard hotel={riverside} quoteHref={QUOTE} />)
    expect(screen.getByText('From, per night')).toBeInTheDocument()
    expect(screen.getByText('PKR 9,500')).toBeInTheDocument()
    unmount()

    showCard(batakundi)
    expect(screen.getByText('Rates')).toBeInTheDocument()
    expect(screen.getByText('Price on request')).toBeInTheDocument()
  })

  it('names Get a quote after the hotel and links it to the quote form', () => {
    showCard()

    expect(screen.getByRole('link', { name: 'Get a quote for Riverside Hotel' })).toHaveAttribute('href', QUOTE)
  })

  it('opens all photos in the viewer at the current photo', async () => {
    const user = showCard()

    await user.click(screen.getByRole('button', { name: 'Next photo of Riverside Hotel' }))
    await user.click(screen.getByRole('button', { name: 'View all 4 photos of Riverside Hotel' }))

    const dialog = screen.getByRole('dialog', { name: 'Photos of Riverside Hotel' })
    expect(within(dialog).getByText('2 / 4')).toBeInTheDocument()
    expect(within(dialog).getByText(/· Double room/)).toBeInTheDocument()
  })
})
