import { describe, expect, it } from 'vitest'

import { DESTINATION_CHIPS } from '@/lib/destinations'
import { HOTEL_CHIPS } from '@/lib/hotels'
import { TRIP_CHIPS } from '@/lib/trips-admin'
import { VEHICLE_CHIPS } from '@/lib/vehicles'
import { HINA } from '@/test/handlers/content-creators'

import {
  addedByLine,
  clearedContentList,
  contentListQuery,
  contentListSearch,
  defaultContentList,
  isContentFiltered,
  parseContentList,
} from './content-list'

// The destinations list as the example (spec M3-03 AC-2): region and status chips, with the API's names.
const CHIPS = {
  region: ['gilgit_baltistan', 'khyber_pakhtunkhwa', 'azad_kashmir', 'punjab'],
  status: ['published', 'draft', 'featured'],
} as const

const params = (search: string) => new URLSearchParams(search)

describe('the content list state in the URL (spec M3-03 AC-2, M3-08 Q1 C)', () => {
  it('starts on the Active tab, page 1, with no search and empty chips', () => {
    expect(defaultContentList(CHIPS)).toEqual({
      tab: 'active',
      q: '',
      page: 1,
      chips: { region: { values: [], mode: 'include' }, status: { values: [], mode: 'include' } },
    })
  })

  it('reads the tab, search, chips with their modes and the page, dropping unknown values', () => {
    const state = parseContentList(
      params('tab=archived&q=+naran+&region=punjab&region=mars&regionMode=exclude&status=draft&page=3'),
      CHIPS,
    )

    expect(state).toEqual({
      tab: 'archived',
      q: 'naran',
      page: 3,
      chips: {
        region: { values: ['punjab'], mode: 'exclude' },
        status: { values: ['draft'], mode: 'include' },
      },
    })
    expect(parseContentList(params('page=-2&tab=old'), CHIPS)).toEqual(defaultContentList(CHIPS))
  })

  it('writes the URL with the defaults left out, so the plain list keeps a clean link', () => {
    const state = parseContentList(params('q=hunza&status=published&status=featured&statusMode=exclude&page=2'), CHIPS)

    expect(contentListSearch(state)).toBe('?q=hunza&status=published&status=featured&statusMode=exclude&page=2')
    expect(contentListSearch(defaultContentList(CHIPS))).toBe('')
  })

  it('asks the API for a page of 20 with the same names, modes and the Archived tab', () => {
    const state = parseContentList(params('tab=archived&q=swat&region=punjab&regionMode=exclude'), CHIPS)

    expect(contentListQuery(state)).toEqual({
      page: 1,
      pageSize: 20,
      q: 'swat',
      region: ['punjab'],
      regionMode: 'exclude',
      archived: true,
    })
    expect(contentListQuery(defaultContentList(CHIPS))).toEqual({ page: 1, pageSize: 20 })
  })

  it('takes a check instead of a fixed list for chips of ids, such as the hotels Destination chip (spec M3-04 AC-2)', () => {
    const chips = { destinationId: (value: string) => value.startsWith('d-'), status: ['draft'] }

    const state = parseContentList(params('destinationId=d-1&destinationId=mars&destinationIdMode=exclude'), chips)

    expect(state.chips.destinationId).toEqual({ values: ['d-1'], mode: 'exclude' })
    expect(defaultContentList(chips).chips.destinationId).toEqual({ values: [], mode: 'include' })
  })

  it('knows when a search or chip is set, and clears them but keeps the tab', () => {
    const state = parseContentList(params('tab=archived&region=punjab&page=2'), CHIPS)

    expect(isContentFiltered(state)).toBe(true)
    expect(isContentFiltered(parseContentList(params('tab=archived&page=2'), CHIPS))).toBe(false)
    expect(clearedContentList(state)).toEqual({ ...defaultContentList(CHIPS), tab: 'archived' })
  })
})

describe('a start-date range on the list (spec M6-01 AC-3)', () => {
  const STATUS = { status: ['planned', 'ongoing'] }

  it('reads from and to only for a list that asks for them, dropping dates that are not real', () => {
    expect(parseContentList(params('from=2026-12-01&to=2026-12-31'), STATUS, { range: true }).range).toEqual({
      from: '2026-12-01',
      to: '2026-12-31',
    })
    expect(parseContentList(params('from=2026-02-30&to=soon'), STATUS, { range: true }).range).toEqual({
      from: '',
      to: '',
    })
    expect(parseContentList(params('from=2026-12-01'), STATUS)).not.toHaveProperty('range')
  })

  it('writes the dates to the URL and the request, counts them as a filter and clears them', () => {
    const state = parseContentList(params('status=planned&from=2026-12-10'), STATUS, { range: true })

    expect(contentListSearch(state)).toBe('?status=planned&from=2026-12-10')
    expect(contentListQuery(state)).toEqual({ page: 1, pageSize: 20, status: ['planned'], from: '2026-12-10' })
    expect(isContentFiltered({ ...state, chips: { status: { values: [], mode: 'include' } } })).toBe(true)
    expect(clearedContentList(state).range).toEqual({ from: '', to: '' })
  })
})

describe('the "Added by" chip (spec M3-10)', () => {
  const LISTS = { DESTINATION_CHIPS, HOTEL_CHIPS, VEHICLE_CHIPS, TRIP_CHIPS }

  it.each(Object.entries(LISTS))(
    '%s keeps people and Unknown in the URL, and drops anything else (AC-4, AC-5)',
    (_, chips) => {
      const state = parseContentList(
        params(`createdBy=unknown&createdBy=someone&createdBy=${HINA.id}&createdByMode=exclude`),
        chips,
      )

      expect(state.chips.createdBy).toEqual({ values: ['unknown', HINA.id], mode: 'exclude' })
      expect(contentListSearch(state)).toBe(`?createdBy=unknown&createdBy=${HINA.id}&createdByMode=exclude`)
      expect(contentListQuery(state)).toMatchObject({ createdBy: ['unknown', HINA.id], createdByMode: 'exclude' })
    },
  )

  it('reads who added an item, or that no one is known (AC-6, AC-7)', () => {
    expect(addedByLine(HINA)).toBe('Added by Hina Raza')
    expect(addedByLine(null)).toBe('Added by: unknown')
  })
})
