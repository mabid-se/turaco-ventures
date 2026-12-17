import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { vehicles } from '@/test/handlers/listings'

import VehicleCard from './VehicleCard'

const vehicle = (name: string) => vehicles.find((item) => item.name === name)!
const bus = vehicle('Luxury bus, 45 seats')
const corolla = vehicle('Toyota Corolla')

function showCard(item = corolla, onQuote = vi.fn()) {
  render(<VehicleCard vehicle={item} onQuote={onQuote} />)
  return userEvent.setup()
}

describe('VehicleCard (spec M1-05 AC-4)', () => {
  it('shows the type badge, name, description, passengers and up to three features', () => {
    showCard(bus)

    expect(screen.getByText('Bus')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Luxury bus, 45 seats' })).toBeInTheDocument()
    expect(screen.getByText('Large groups and long routes')).toBeInTheDocument()
    expect(screen.getByText('Up to 45 passengers')).toBeInTheDocument()
    const facts = screen.getByRole('list', { name: 'Facts' })
    expect(
      within(facts)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Air-conditioned', 'Reclining seats', 'Two drivers on long routes'])
  })

  it('shows a formatted description as plain text, without its tags (spec M7-15)', () => {
    showCard({ ...corolla, description: '<p>A <strong>comfortable</strong> sedan.</p><ul><li>AC</li></ul>' })

    expect(screen.getByText('A comfortable sedan. AC')).toBeInTheDocument()
    expect(screen.queryByText(/<p>/)).not.toBeInTheDocument()
  })

  it('names a van Hiace and a jeep 4x4 (Decision Q3)', () => {
    const { unmount } = render(<VehicleCard vehicle={vehicle('Toyota Hiace Grand Cabin')} onQuote={vi.fn()} />)
    expect(screen.getByText('Hiace')).toBeInTheDocument()
    unmount()

    showCard(vehicle('Toyota Prado 4x4'))
    expect(screen.getByText('4x4')).toBeInTheDocument()
  })

  it('shows the day rate or Price on request', () => {
    const { unmount } = render(<VehicleCard vehicle={corolla} onQuote={vi.fn()} />)
    expect(screen.getByText('From, per day')).toBeInTheDocument()
    expect(screen.getByText('PKR 9,000')).toBeInTheDocument()
    unmount()

    showCard(bus)
    expect(screen.getByText('Rates')).toBeInTheDocument()
    expect(screen.getByText('Price on request')).toBeInTheDocument()
  })

  it('steps through the photos and opens them in the viewer', async () => {
    const user = showCard()

    const photos = screen.getByRole('region', { name: 'Photos of Toyota Corolla' })
    expect(within(photos).getByText('1 / 2')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next photo of Toyota Corolla' }))
    expect(within(photos).getByText('2 / 2')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'View all 2 photos of Toyota Corolla' }))

    expect(screen.getByRole('dialog', { name: 'Photos of Toyota Corolla' })).toBeInTheDocument()
  })

  it('names Get a quote after the vehicle and calls onQuote', async () => {
    const onQuote = vi.fn()
    const user = showCard(corolla, onQuote)

    await user.click(screen.getByRole('button', { name: 'Get a quote for Toyota Corolla' }))

    expect(onQuote).toHaveBeenCalledTimes(1)
  })
})
