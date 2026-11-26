import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { http, HttpResponse } from 'msw'

import { apiUrl } from '@/test/handlers/api-url'
import { manyTrips, pagedTripsHandler, tripList, tripListErrorHandler, tripRequests } from '@/test/handlers/trips'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import TripFilter from './TripFilter'

beforeEach(() => {
  window.history.replaceState(null, '', '/trips')
})
afterEach(() => {
  vi.unstubAllGlobals()
})

type Initial = { category?: string; type?: string; sort?: string }

function showFilter(initial?: Initial, trips = tripList) {
  render(<TripFilter list={{ mode: 'page', trips }} initial={initial} />)
  return userEvent.setup()
}

const results = () => screen.getByRole('region', { name: 'Trips' })
const cardTitles = () =>
  within(results())
    .queryAllByRole('article')
    .map((card) => within(card).getByRole('heading', { level: 3 }).textContent!.split(/[,:&]/)[0]!.trim())
const group = (name: string) => screen.getByRole('group', { name })
const chip = (name: RegExp | string) => within(group('Who is travelling')).getByRole('button', { name })

async function chooseSort(user: ReturnType<typeof userEvent.setup>, label: string) {
  screen.getByRole('combobox', { name: 'Sort by' }).focus()
  await user.keyboard('{Enter}')
  await user.click(await screen.findByRole('option', { name: label }))
}

describe('TripFilter in page mode (spec M1-04 AC-2, AC-3, AC-4)', () => {
  it('shows every trip by next departure, with who it suits, and ends with the custom trip tile', () => {
    showFilter()

    expect(cardTitles()).toEqual(['Naran', 'Swat', 'Neelum Valley', 'Hunza', 'Skardu'])
    expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveTextContent('Next departure')
    expect(within(results()).getAllByRole('list', { name: 'Suits' })).toHaveLength(5)
    const tile = within(results()).getByRole('link', { name: /Custom trip/ })
    expect(tile).toHaveAttribute('href', '/request-quote?need=trip&category=custom')
    expect(tile).toHaveTextContent('Plan my trip')
  })

  it('sorts with the shared dropdown: a check on the current sort and no search box (spec M2-13 AC-1, AC-7)', async () => {
    const user = showFilter()

    screen.getByRole('combobox', { name: 'Sort by' }).focus()
    await user.keyboard('{Enter}')
    expect(await screen.findByRole('option', { name: 'Next departure' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getAllByRole('combobox')).toHaveLength(1)
  })

  it('counts each category from the whole list and links Custom trip to the quote form', () => {
    showFilter()

    expect(
      within(group('Who is travelling'))
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual([
      'All 5',
      'Students 1',
      'Families 4',
      'Honeymoon 1',
      'Friends and solo 1',
      'Corporate teams 1',
      'Visitors from abroad 2',
    ])
    expect(within(group('Who is travelling')).getByRole('link', { name: 'Custom trip' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&category=custom',
    )
  })

  it('filters by category and dates at once and writes them to the URL', async () => {
    const user = showFilter()

    await user.click(chip(/^Families/))
    expect(chip(/^Families/)).toHaveAttribute('aria-pressed', 'true')
    expect(chip(/^All/)).toHaveAttribute('aria-pressed', 'false')
    expect(cardTitles()).toEqual(['Naran', 'Swat', 'Neelum Valley', 'Hunza'])

    await user.click(within(group('Dates')).getByRole('button', { name: 'Flexible dates' }))
    expect(cardTitles()).toEqual(['Swat', 'Hunza'])
    expect(window.location.search).toBe('?category=families&type=flexible')
    expect(screen.getByRole('status')).toHaveTextContent('2 trips')
  })

  it('shows a both trip under fixed dates too', async () => {
    const user = showFilter()

    await user.click(within(group('Dates')).getByRole('button', { name: 'Fixed dates' }))
    expect(cardTitles()).toEqual(['Naran', 'Swat', 'Neelum Valley'])
  })

  it('sorts by price and by popularity and keeps the sort in the URL', async () => {
    const user = showFilter()

    await chooseSort(user, 'Price: low to high')
    expect(cardTitles()).toEqual(['Swat', 'Naran', 'Neelum Valley', 'Hunza', 'Skardu'])
    expect(window.location.search).toBe('?sort=price')

    await chooseSort(user, 'Popularity')
    expect(cardTitles()).toEqual(['Naran', 'Neelum Valley', 'Swat', 'Hunza', 'Skardu'])
    expect(window.location.search).toBe('?sort=popularity')
  })

  it('opens with the filter and sort from the URL', () => {
    showFilter({ category: 'visitors_from_abroad', type: 'flexible', sort: 'price' })
    expect(cardTitles()).toEqual(['Skardu'])
  })

  it('treats an unknown category, type and sort as the defaults', () => {
    showFilter({ category: 'pilgrims', type: 'both', sort: 'cheapest' })
    expect(chip(/^All/)).toHaveAttribute('aria-pressed', 'true')
    expect(cardTitles()).toHaveLength(5)
  })

  it('opens and closes the phone panel and marks it active while a filter is set', async () => {
    const user = showFilter()
    const toggle = screen.getByRole('button', { name: 'Filters' })

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveAttribute('aria-controls', 'trip-filter-panel')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')

    await user.click(chip(/^Students/))
    expect(screen.getByRole('button', { name: 'Filters (active)' })).toBeInTheDocument()
  })

  it('shows no match with Clear filters, which resets and focuses All, and hides the custom tile', async () => {
    const user = showFilter()

    await user.click(chip(/^Honeymoon/))
    await user.click(within(group('Dates')).getByRole('button', { name: 'Fixed dates' }))

    expect(within(results()).getByRole('heading', { name: 'No trips match these filters' })).toBeInTheDocument()
    expect(within(results()).queryByRole('link', { name: /Plan my trip/ })).not.toBeInTheDocument()
    expect(within(results()).getByRole('link', { name: 'Plan a custom trip' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&category=custom',
    )
    await user.click(within(results()).getByRole('button', { name: 'Clear filters' }))

    expect(cardTitles()).toHaveLength(5)
    expect(chip(/^All/)).toHaveFocus()
    expect(window.location.search).toBe('')
  })

  it('shows 12 cards, then 12 more with Show more trips, and the custom tile after the last trip', async () => {
    const user = showFilter(undefined, manyTrips(30))

    expect(within(results()).getAllByRole('article')).toHaveLength(12)
    expect(within(results()).queryByRole('link', { name: /Plan my trip/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Show more trips' }))
    expect(within(results()).getAllByRole('article')).toHaveLength(24)
    await user.click(screen.getByRole('button', { name: 'Show more trips' }))

    expect(within(results()).getAllByRole('article')).toHaveLength(30)
    expect(screen.queryByRole('button', { name: 'Show more trips' })).not.toBeInTheDocument()
    expect(within(results()).getByRole('link', { name: /Plan my trip/ })).toBeInTheDocument()
  })

  it('reveals more cards when the visitor scrolls near the end of the grid', () => {
    const callbacks: IntersectionObserverCallback[] = []
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          callbacks.push(callback)
        }
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return []
        }
      },
    )
    showFilter(undefined, manyTrips(30))

    act(() => {
      callbacks.at(-1)!([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver)
    })

    expect(within(results()).getAllByRole('article')).toHaveLength(24)
  })
})

describe('TripFilter in API mode, from 100 trips (spec M1-04 Decision Q1)', () => {
  const firstPage = { data: manyTrips(20), meta: { page: 1, pageSize: 20, total: 120 } }

  beforeEach(() => {
    tripRequests.length = 0
  })

  function showApiFilter(initial?: Initial) {
    renderWithQuery(<TripFilter list={{ mode: 'api', firstPage }} initial={initial} />)
    return userEvent.setup()
  }

  it('shows the server first page without asking the API, with no counts and no price sort', async () => {
    const user = showApiFilter()

    expect(within(results()).getAllByRole('article')).toHaveLength(20)
    expect(screen.getByRole('status')).toHaveTextContent('120 trips')
    expect(chip('Families')).toBeInTheDocument()
    screen.getByRole('combobox', { name: 'Sort by' }).focus()
    await user.keyboard('{Enter}')
    expect((await screen.findAllByRole('option')).map((option) => option.textContent)).toEqual([
      'Next departure',
      'Popularity',
    ])
    expect(tripRequests).toHaveLength(0)
  })

  it('asks the API for each filter, showing skeletons until the first page arrives', async () => {
    let release = () => {}
    const answered = new Promise<void>((resolve) => {
      release = resolve
    })
    server.use(pagedTripsHandler(45, { wait: answered }))
    const user = showApiFilter()

    await user.click(chip('Families'))

    expect(within(results()).getByRole('status')).toHaveTextContent('Loading trips')
    release()
    expect(await within(results()).findByText('45 trips')).toBeInTheDocument()
    expect(within(results()).getAllByRole('article')).toHaveLength(20)
    expect(tripRequests.at(-1)?.toString()).toBe('category=families&sort=next_departure&page=1&pageSize=20')
  })

  it('loads the next page while page x pageSize is below the total', async () => {
    server.use(pagedTripsHandler(45))
    const user = showApiFilter({ type: 'flexible', sort: 'popularity' })

    expect(await within(results()).findByText('45 trips')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Show more trips' }))
    await vi.waitFor(() => expect(within(results()).getAllByRole('article')).toHaveLength(40))
    await user.click(screen.getByRole('button', { name: 'Show more trips' }))
    await vi.waitFor(() => expect(within(results()).getAllByRole('article')).toHaveLength(45))

    expect(screen.queryByRole('button', { name: 'Show more trips' })).not.toBeInTheDocument()
    expect(within(results()).getByRole('link', { name: /Plan my trip/ })).toBeInTheDocument()
    expect(tripRequests.map((query) => query.get('page'))).toEqual(['1', '2', '3'])
    expect(tripRequests[0]?.get('sort')).toBeNull()
  })

  it('shows the error with the filter still there when a filtered list fails', async () => {
    server.use(tripListErrorHandler)
    const user = showApiFilter()

    await user.click(chip('Students'))

    expect(await within(results()).findByRole('alert')).toHaveTextContent('We could not load trips')
    expect(screen.getByRole('region', { name: 'Find your trip' })).toBeInTheDocument()
  })

  it('says it could not load more trips and tries again', async () => {
    let failNext = true
    server.use(
      http.get(apiUrl('/api/v1/public/trips'), ({ request }) => {
        if (failNext) {
          failNext = false
          return HttpResponse.json({ statusCode: 503, message: 'Service unavailable', errors: [] }, { status: 503 })
        }
        const pageNumber = Number(new URL(request.url).searchParams.get('page'))
        return HttpResponse.json({
          data: manyTrips(40).slice(20),
          meta: { page: pageNumber, pageSize: 20, total: 120 },
        })
      }),
    )
    const user = showApiFilter()

    await user.click(screen.getByRole('button', { name: 'Show more trips' }))
    expect(await screen.findByText('We could not load more trips')).toBeInTheDocument()
    expect(within(results()).getAllByRole('article')).toHaveLength(20)

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    await vi.waitFor(() => expect(within(results()).getAllByRole('article')).toHaveLength(40))
  })
})
