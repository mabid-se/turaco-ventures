import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'

import type { TripSummary } from '@/lib/utils'
import { destinationList } from '@/test/handlers/destinations'

import DestinationFilter from './DestinationFilter'

beforeEach(() => {
  window.history.replaceState(null, '', '/destinations')
})

const summaries: Record<string, TripSummary> = {
  'naran-kaghan-valley': { scheduleLabel: 'Every Thursday', lowestPrice: 16500, nextDeparture: '2026-11-19' },
  'swat-valley': { scheduleLabel: null, lowestPrice: 12000, nextDeparture: '2026-12-01' },
}

function showFilter(initial?: { q?: string; region?: string; sort?: string }) {
  render(<DestinationFilter destinations={destinationList} summaries={summaries} initial={initial} />)
  return userEvent.setup()
}

const cardNames = () => screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
const search = () => screen.getByRole('searchbox', { name: 'Search destinations' })
const chip = (name: string) => screen.getByRole('button', { name })

async function chooseSort(user: ReturnType<typeof userEvent.setup>, label: string) {
  screen.getByRole('combobox', { name: 'Sort by' }).focus()
  await user.keyboard('{Enter}')
  await user.click(await screen.findByRole('option', { name: label }))
}

describe('DestinationFilter (spec M1-03 AC-3, AC-4)', () => {
  it('shows every destination in the API order inside a search form', () => {
    showFilter()

    expect(screen.getByRole('search')).toContainElement(search())
    expect(cardNames()).toEqual(['Hunza Valley', 'Naran & Kaghan Valley', 'Skardu', 'Swat Valley'])
    expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveTextContent('Popularity')
  })

  it('keeps only search and region in the card, as the mockup (spec M1-11 AC-1, AC-2)', () => {
    showFilter()

    const card = screen.getByRole('search')
    expect(card).toHaveClass('lg:grid-cols-start-80', 'lg:items-start')
    expect(card).not.toHaveClass('lg:items-end')
    expect(card).toContainElement(search())
    expect(within(card).getByRole('group', { name: 'Region' })).toBeInTheDocument()
    expect(within(card).queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('puts Sort by above the cards, on the right (spec M1-11 AC-3)', () => {
    showFilter()

    const results = screen.getByRole('region', { name: 'Destinations' })
    const sort = within(results).getByRole('combobox', { name: 'Sort by' })
    const cards = within(results).getByRole('list')
    expect(sort.compareDocumentPosition(cards) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('sorts with the shared dropdown: a check on the current sort and no search box (spec M2-13 AC-1, AC-7)', async () => {
    const user = showFilter()

    screen.getByRole('combobox', { name: 'Sort by' }).focus()
    await user.keyboard('{Enter}')
    expect(await screen.findByRole('option', { name: 'Popularity' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getAllByRole('combobox')).toHaveLength(1)
  })

  it('filters by name, summary and region as the visitor types', async () => {
    const user = showFilter()

    await user.type(search(), 'swat')
    expect(cardNames()).toEqual(['Swat Valley'])

    await user.clear(search())
    await user.type(search(), 'GILGIT')
    expect(cardNames()).toEqual(['Hunza Valley', 'Skardu'])

    await user.clear(search())
    await user.type(search(), 'naran & kaghan valley summary')
    expect(cardNames()).toEqual(['Naran & Kaghan Valley'])
  })

  it('counts each region from the whole list and lists only regions with destinations', () => {
    showFilter()

    const region = screen.getByRole('group', { name: 'Region' })
    expect(
      within(region)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['All 4', 'Gilgit-Baltistan 2', 'Khyber Pakhtunkhwa 2'])
  })

  it('presses one chip at a time', async () => {
    const user = showFilter()
    expect(chip('All 4')).toHaveAttribute('aria-pressed', 'true')

    await user.click(chip('Khyber Pakhtunkhwa 2'))

    expect(chip('Khyber Pakhtunkhwa 2')).toHaveAttribute('aria-pressed', 'true')
    expect(chip('All 4')).toHaveAttribute('aria-pressed', 'false')
    expect(cardNames()).toEqual(['Naran & Kaghan Valley', 'Swat Valley'])
  })

  it('sorts by price and by next departure', async () => {
    const user = showFilter()

    await chooseSort(user, 'Price: low to high')
    expect(cardNames()).toEqual(['Swat Valley', 'Naran & Kaghan Valley', 'Hunza Valley', 'Skardu'])

    await chooseSort(user, 'Next departure')
    expect(cardNames()).toEqual(['Naran & Kaghan Valley', 'Swat Valley', 'Hunza Valley', 'Skardu'])
  })

  it('writes q, region and sort to the URL', async () => {
    const user = showFilter()

    await user.type(search(), 'valley')
    await user.click(chip('Khyber Pakhtunkhwa 2'))
    await chooseSort(user, 'Price: low to high')

    expect(window.location.pathname).toBe('/destinations')
    expect(window.location.search).toBe('?q=valley&region=khyber_pakhtunkhwa&sort=price')

    await user.clear(search())
    await user.click(chip('All 4'))
    await chooseSort(user, 'Popularity')
    expect(window.location.search).toBe('')
  })

  it('opens with the filter and sort from the URL', () => {
    showFilter({ q: 'valley', region: 'gilgit_baltistan', sort: 'price' })

    expect(search()).toHaveValue('valley')
    expect(chip('Gilgit-Baltistan 2')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveTextContent('Price: low to high')
    expect(cardNames()).toEqual(['Hunza Valley'])
  })

  it('treats an unknown region as All and an unknown sort as Popularity', () => {
    showFilter({ region: 'azad_kashmir', sort: 'cheapest' })

    expect(chip('All 4')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveTextContent('Popularity')
    expect(cardNames()).toHaveLength(4)
  })

  it('announces the number shown', async () => {
    const user = showFilter()
    expect(screen.getByRole('status')).toHaveTextContent('4 destinations')

    await user.type(search(), 'swat')
    expect(screen.getByRole('status')).toHaveTextContent('1 destination')
  })

  it('shows no match with Clear filters, which resets and focuses the search', async () => {
    const user = showFilter({ sort: 'price' })

    await user.click(chip('Gilgit-Baltistan 2'))
    await user.type(search(), 'swat')

    expect(cardNames()).toEqual([])
    expect(screen.getByRole('heading', { name: 'No destinations match your search' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Try another name or region. If the place you have in mind is not listed, we can still plan a custom trip there.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Plan a custom trip' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&category=custom',
    )

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(search()).toHaveValue('')
    expect(search()).toHaveFocus()
    expect(chip('All 4')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveTextContent('Popularity')
    expect(cardNames()).toHaveLength(4)
    expect(window.location.search).toBe('')
  })

  it('passes each destination its trip summary', () => {
    showFilter()

    const naran = screen.getAllByRole('article')[1]!
    expect(within(naran).getByText('Every Thursday')).toBeInTheDocument()
  })
})
