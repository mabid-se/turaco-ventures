import { describe, expect, it } from 'vitest'

import {
  boardColumnQuery,
  boardStatuses,
  chipLabel,
  clearedInbox,
  DEFAULT_INBOX,
  isFiltered,
  leadInboxSearch,
  leadListQuery,
  nextLeadSort,
  parseLeadInbox,
  sortValueOf,
  statusTabOf,
  withStatusTab,
} from './lead-inbox'

const ASSIGNEE = '3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f'
const parse = (search: string) => parseLeadInbox(new URLSearchParams(search))

describe('parseLeadInbox (spec M2-05 AC-3, AC-7)', () => {
  it('opens on the Open statuses, newest first, 20 rows, page 1', () => {
    expect(parse('')).toEqual(DEFAULT_INBOX)
    expect(statusTabOf(DEFAULT_INBOX)).toBe('open')
    expect(leadListQuery(DEFAULT_INBOX)).toEqual({
      page: 1,
      pageSize: 20,
      status: ['new', 'in_discussion', 'quoted', 'postponed', 'no_response'],
    })
  })

  it('reads every value back from the URL it wrote', () => {
    const search =
      '?q=TV+2611.58&status=new&status=quoted&statusMode=exclude&assignee=me&assignee=none' +
      `&assignee=${ASSIGNEE}&source=website&sourceMode=exclude&requestType=trip&city=Lahore&destination=Hunza` +
      '&createdFrom=2026-11-01&createdTo=2026-11-30&travelFrom=2026-12-01&travelTo=2027-01-31' +
      '&sort=name&order=desc&pageSize=50&page=2'
    const state = parse(search)
    expect(leadInboxSearch(state)).toBe(search)
    expect(state.assignee).toEqual({ values: ['me', 'none', ASSIGNEE], mode: 'include' })
    expect(state.sort).toEqual({ key: 'name', order: 'desc' })
  })

  it('drops unknown and malformed values', () => {
    const state = parse(
      '?status=lost&status=new&statusMode=maybe&assignee=bilal&source=tiktok&requestType=cruise' +
        '&createdFrom=2026-02-30&travelTo=soon&sort=price&order=up&pageSize=30&page=-2',
    )
    expect(state.status).toEqual({ values: ['new'], mode: 'include' })
    expect(state.assignee.values).toEqual([])
    expect(state.source.values).toEqual([])
    expect(state.requestType.values).toEqual([])
    expect([state.createdFrom, state.travelTo]).toEqual(['', ''])
    expect([state.sort, state.pageSize, state.page]).toEqual([null, 20, 1])
  })

  it('keeps the All tab in the URL, because no status means Open', () => {
    const all = withStatusTab(DEFAULT_INBOX, 'all')
    expect(leadInboxSearch(all)).toBe('?status=all')
    expect(statusTabOf(parse('?status=all'))).toBe('all')
    expect(leadListQuery(all).status).toBeUndefined()
  })
})

describe('leadListQuery (spec M2-05 AC-4, AC-5, AC-6)', () => {
  it('sends several values with the exclude mode, and the sort and page', () => {
    const state = parse('?source=website&source=whatsapp&sourceMode=exclude&sort=travel_dates&page=3&pageSize=10')
    expect(leadListQuery(state)).toMatchObject({
      source: ['website', 'whatsapp'],
      sourceMode: 'exclude',
      sort: 'travel_dates',
      order: 'asc',
      page: 3,
      pageSize: 10,
    })
  })

  it('leaves out empty text, dates and an exclude mode without values', () => {
    const query = leadListQuery(parse('?q=+&city=&sourceMode=exclude'))
    expect(query).not.toHaveProperty('q')
    expect(query).not.toHaveProperty('city')
    expect(query).not.toHaveProperty('sourceMode')
  })
})

describe('status tabs (spec M2-05 AC-3, Assumptions)', () => {
  it('sets the status filter from a tab, back on page 1', () => {
    const onPage3 = { ...DEFAULT_INBOX, page: 3 }
    expect(withStatusTab(onPage3, 'new')).toMatchObject({ status: { values: ['new'], mode: 'include' }, page: 1 })
    expect(statusTabOf(withStatusTab(DEFAULT_INBOX, 'finished'))).toBe('finished')
  })

  it('presses no tab when the status filter is not exactly a group', () => {
    expect(statusTabOf(parse('?status=new&status=quoted'))).toBeNull()
    expect(statusTabOf(parse('?status=new&statusMode=exclude'))).toBeNull()
  })
})

describe('Clear filters (spec M2-05 AC-4, Q4 A)', () => {
  it('counts as filtered once a filter differs, not for sort or page size', () => {
    expect(isFiltered(DEFAULT_INBOX)).toBe(false)
    expect(isFiltered(parse('?sort=name&pageSize=50&page=2'))).toBe(false)
    expect(isFiltered(parse('?status=new'))).toBe(true)
    expect(isFiltered(parse('?city=Lahore'))).toBe(true)
  })

  it('goes back to the Open tab, page 1, and keeps the sort and page size', () => {
    const cleared = clearedInbox(parse('?status=new&sourceMode=exclude&source=facebook&sort=name&pageSize=50&page=4'))
    expect(statusTabOf(cleared)).toBe('open')
    expect(cleared).toMatchObject({ sort: { key: 'name', order: 'asc' }, pageSize: 50, page: 1 })
    expect(isFiltered(cleared)).toBe(false)
  })
})

describe('sorting (spec M2-05 AC-6)', () => {
  it('starts a new column in its own order and flips the current one', () => {
    expect(nextLeadSort(null, 'name')).toEqual({ key: 'name', order: 'asc' })
    expect(nextLeadSort({ key: 'name', order: 'asc' }, 'name')).toEqual({ key: 'name', order: 'desc' })
    expect(nextLeadSort(null, 'received_on')).toEqual({ key: 'received_on', order: 'asc' })
    expect(nextLeadSort({ key: 'received_on', order: 'asc' }, 'received_on')).toBeNull()
  })

  it('names the sort menu choice, newest first by default', () => {
    expect(sortValueOf(null)).toBe('received_on:desc')
    expect(sortValueOf({ key: 'travel_dates', order: 'desc' })).toBe('travel_dates:desc')
  })
})

describe('chipLabel (spec M2-05 AC-5)', () => {
  const labels = { website: 'Website', whatsapp: 'WhatsApp', facebook: 'Facebook' }

  it('shows the name alone, then the first value and how many more', () => {
    expect(chipLabel('Source', { values: [], mode: 'include' }, labels)).toBe('Source')
    expect(chipLabel('Source', { values: ['website'], mode: 'include' }, labels)).toBe('Source: Website')
    expect(chipLabel('Source', { values: ['website', 'whatsapp'], mode: 'include' }, labels)).toBe('Source: Website +1')
  })

  it('says not when the chip excludes', () => {
    expect(chipLabel('Source', { values: ['facebook'], mode: 'exclude' }, labels)).toBe('Source: not Facebook')
  })
})

describe('the board view (spec M4-01 AC-1, AC-2, AC-5)', () => {
  it('reads and writes view=board, and no view means the table', () => {
    expect(parse('').view).toBe('table')
    expect(parse('view=list').view).toBe('table')
    const board = parse('view=board&q=Hamza')
    expect(board.view).toBe('board')
    expect(leadInboxSearch(board)).toBe('?q=Hamza&view=board')
    expect(leadInboxSearch({ ...board, view: 'table' })).toBe('?q=Hamza')
  })

  it('keeps the view out of the filters and through Clear filters', () => {
    const board = parse('view=board')
    expect(isFiltered(board)).toBe(false)
    expect(clearedInbox(parse('view=board&q=Hamza')).view).toBe('board')
  })

  it('lists the statuses in the filter in the status order (Q3 A)', () => {
    expect(boardStatuses(parse(''))).toEqual(['new', 'in_discussion', 'quoted', 'postponed', 'no_response'])
    expect(boardStatuses(parse('status=quoted&status=new'))).toEqual(['new', 'quoted'])
    expect(boardStatuses(parse('status=all'))).toHaveLength(9)
    expect(boardStatuses(parse('status=new&status=invalid&statusMode=exclude'))).toEqual([
      'in_discussion',
      'quoted',
      'postponed',
      'no_response',
      'confirmed',
      'not_interested',
      'cancelled',
    ])
  })

  it('asks for one status with the filters and sort, 20 a page, whatever the table page', () => {
    const state = parse('q=Hamza&status=new&status=quoted&source=call&sort=name&order=asc&pageSize=50&page=3')
    expect(boardColumnQuery(state, 'quoted', 2)).toEqual({
      page: 2,
      pageSize: 20,
      q: 'Hamza',
      status: ['quoted'],
      source: ['call'],
      sort: 'name',
      order: 'asc',
    })
    expect(boardColumnQuery(parse('status=new&statusMode=exclude'), 'quoted', 1)).toEqual({
      page: 1,
      pageSize: 20,
      status: ['quoted'],
    })
  })
})

describe('trip and exact city filters (spec M4-08 AC-9, AC-11)', () => {
  const TRIP = '9f8e7d6c-5b4a-4392-8170-6f5e4d3c2b1a'

  it('reads trips and exact cities from the address, with their modes, and writes them back', () => {
    const search = `?trip=${TRIP}&trip=none&tripMode=exclude&cityIs=Lahore&cityIs=none`
    const state = parse(search)

    expect(state.trip).toEqual({ values: [TRIP, 'none'], mode: 'exclude' })
    expect(state.cityIs).toEqual({ values: ['Lahore', 'none'], mode: 'include' })
    expect(leadInboxSearch(state)).toBe(search)
    expect(isFiltered(state)).toBe(true)
  })

  it('drops a trip that is not an id or none, and a blank or too long city', () => {
    const state = parse(`trip=abc&trip=${TRIP}&cityIs=%20&cityIs=${'x'.repeat(101)}`)

    expect(state.trip.values).toEqual([TRIP])
    expect(state.cityIs.values).toEqual([])
  })

  it('sends them to the API with their modes', () => {
    const query = leadListQuery(parse(`trip=${TRIP}&tripMode=exclude&cityIs=Lahore`))

    expect(query).toMatchObject({ trip: [TRIP], tripMode: 'exclude', cityIs: ['Lahore'] })
    expect(query).not.toHaveProperty('cityIsMode')
  })

  it('clears them with Clear filters', () => {
    const cleared = clearedInbox(parse(`trip=${TRIP}&cityIs=Lahore`))

    expect(cleared.trip.values).toEqual([])
    expect(cleared.cityIs.values).toEqual([])
  })
})

describe('dates in the address (bug found in spec M4-08)', () => {
  it('drops an impossible date instead of failing', () => {
    expect(parse('createdFrom=2026-13-01&createdTo=2026-02-30').createdFrom).toBe('')
    expect(parse('createdTo=2026-02-30').createdTo).toBe('')
  })
})
