import { vehicles } from '@/test/handlers/listings'
import QuoteDialog from '@/app/(public)/_components/quick-quote/QuoteDialog'
import { quoteOptions } from '@/test/handlers/quote'
import { renderWithQuery } from '@/test/render'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'

import VehicleFilter from './VehicleFilter'

const show = (type: string | null = null, items = vehicles) => {
  renderWithQuery(<VehicleFilter vehicles={items} initial={type} />)
  return userEvent.setup()
}

const results = () => screen.getByRole('region', { name: 'Vehicles' })
const cardNames = () =>
  within(results())
    .queryAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent)
const chip = (name: RegExp) => screen.getByRole('button', { name })

beforeEach(() => {
  window.history.replaceState(null, '', '/transport')
})

describe('VehicleFilter cards and type chips (spec M1-05 AC-4)', () => {
  it('shows every vehicle on the vehicle card in the API order', () => {
    show()

    expect(cardNames()).toEqual(vehicles.map((vehicle) => vehicle.name))
    expect(within(results()).getByRole('status')).toHaveTextContent('6 vehicles')
  })

  it('lists All and the types with vehicles in the filter order, a van as Hiace', () => {
    show()

    const filter = screen.getByRole('group', { name: 'Vehicle type' })
    expect(
      within(filter)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['All 6', 'Cars 1', '4x4 1', 'Hiace 1', 'Coaster 2', 'Bus 1'])
  })

  it('filters by type and writes ?type= with the API value', async () => {
    const user = show()

    await user.click(chip(/^Hiace/))

    expect(cardNames()).toEqual(['Toyota Hiace Grand Cabin'])
    expect(chip(/^Hiace/)).toHaveAttribute('aria-pressed', 'true')
    expect(window.location.search).toBe('?type=van')
  })

  it('opens with the type from the URL and treats an unknown type as All', () => {
    const { unmount } = renderWithQuery(<VehicleFilter vehicles={vehicles} initial="coaster" />)
    expect(cardNames()).toEqual(['Toyota Coaster, 22 seats', 'Toyota Coaster 4C, 29 seats'])
    unmount()

    show('hiace')
    expect(cardNames()).toHaveLength(6)
    expect(chip(/^All/)).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('VehicleFilter no match (spec M1-05 AC-5)', () => {
  it('shows no match for a type without vehicles, and Clear filter goes back to All', async () => {
    const user = show(
      'bus',
      vehicles.filter((vehicle) => vehicle.type !== 'bus'),
    )

    expect(within(results()).getByText('No vehicles match this filter')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear filter' }))

    expect(cardNames()).toHaveLength(5)
    expect(chip(/^All/)).toHaveFocus()
  })
})

describe('VehicleFilter quote dialog (spec M4-07 AC-8)', () => {
  it('opens the quick quote with the vehicle from its card chosen', async () => {
    renderWithQuery(
      <QuoteDialog options={quoteOptions} isProduction={false}>
        <VehicleFilter vehicles={vehicles} />
      </QuoteDialog>,
    )
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Get a quote for Toyota Coaster, 22 seats' }))

    const dialog = await screen.findByRole('dialog', { name: 'Request a quote' })
    expect(dialog).toHaveAccessibleDescription('Toyota Coaster, 22 seats. Four short steps, no account.')
    // The form's code loads when the dialog opens (spec M7-02 AC-6).
    expect(await within(dialog).findByRole('combobox', { name: 'Which vehicle' }, { timeout: 5000 })).toHaveTextContent(
      'Toyota Coaster, 22 seats',
    )
  })
})
