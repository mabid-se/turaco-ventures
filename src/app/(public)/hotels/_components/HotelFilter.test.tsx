import { hotels } from '@/test/handlers/listings'
import QuoteDialog from '@/app/(public)/_components/quick-quote/QuoteDialog'
import { quoteOptions } from '@/test/handlers/quote'
import { renderWithQuery } from '@/test/render'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'

import HotelFilter from './HotelFilter'

const show = (destination: string | null = null) => {
  renderWithQuery(<HotelFilter hotels={hotels} initial={destination} />)
  return userEvent.setup()
}

const results = () => screen.getByRole('region', { name: 'Hotels' })
const cardNames = () =>
  within(results())
    .queryAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent)
const chip = (name: RegExp) => screen.getByRole('button', { name })

beforeEach(() => {
  window.history.replaceState(null, '', '/hotels')
})

describe('HotelFilter cards and destination chips (spec M1-05 AC-2)', () => {
  it('shows every hotel on the hotel card in the API order, with the guide price line', () => {
    show()

    expect(cardNames()).toEqual(hotels.map((hotel) => hotel.name))
    expect(within(results()).getByText('Prices are a guide. Your quote has the final price for your dates.'))
    expect(within(results()).getByRole('status')).toHaveTextContent('5 hotels')
  })

  it('lists All and each destination with its count, most hotels first', () => {
    show()

    const filter = screen.getByRole('group', { name: 'Destination' })
    expect(
      within(filter)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['All 5', 'Hunza Valley 2', 'Naran & Kaghan Valley 2', 'Swat Valley 1'])
    expect(chip(/^All/)).toHaveAttribute('aria-pressed', 'true')
  })

  it('filters by destination, presses the chip and writes ?destination= to the URL', async () => {
    const user = show()

    await user.click(chip(/^Hunza Valley/))

    expect(cardNames()).toEqual(['Apricot Garden Hotel', 'Attabad Lakeside Huts'])
    expect(chip(/^Hunza Valley/)).toHaveAttribute('aria-pressed', 'true')
    expect(chip(/^All/)).toHaveAttribute('aria-pressed', 'false')
    expect(window.location.search).toBe('?destination=hunza-valley')
    expect(within(results()).getByRole('status')).toHaveTextContent('2 hotels')

    await user.click(chip(/^All/))
    expect(window.location.search).toBe('')
  })

  it('opens with the destination from the URL, as the destination page links it', () => {
    show('naran-kaghan-valley')

    expect(cardNames()).toEqual(['Riverside Hotel', 'Batakundi Camp Resort'])
    expect(chip(/^Naran & Kaghan Valley/)).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('HotelFilter no match (spec M1-05 AC-5)', () => {
  it('shows no match for a destination without hotels, and Clear filter goes back to All', async () => {
    const user = show('fairy-meadows')

    expect(cardNames()).toEqual([])
    expect(within(results()).getByText('No hotels match this filter')).toBeInTheDocument()
    expect(
      within(results()).getByText('Clear the filter, or tell us what you need and we will find it.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear filter' }))

    expect(cardNames()).toHaveLength(5)
    expect(chip(/^All/)).toHaveFocus()
    expect(window.location.search).toBe('')
  })
})

describe('HotelFilter quote dialog (spec M4-07 AC-8)', () => {
  it('opens the quick quote with the hotel from its card chosen', async () => {
    renderWithQuery(
      <QuoteDialog options={quoteOptions} isProduction={false}>
        <HotelFilter hotels={hotels} />
      </QuoteDialog>,
    )
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Get a quote for Attabad Lakeside Huts' }))

    const dialog = await screen.findByRole('dialog', { name: 'Request a quote' })
    expect(dialog).toHaveAccessibleDescription('Attabad Lakeside Huts. Four short steps, no account.')
    // The form's code loads when the dialog opens (spec M7-02 AC-6).
    expect(await within(dialog).findByRole('combobox', { name: 'Which hotel' }, { timeout: 5000 })).toHaveTextContent(
      'Attabad Lakeside Huts',
    )
  })
})
