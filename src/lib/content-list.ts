import { isCalendarDate } from '@/lib/format/formatCalendarDate'
import type { ChipFilter } from '@/lib/lead-inbox'

// The shared content list (spec M3-03 AC-1 to AC-3, M3-08 Q1 C): destinations, hotels, transport and trips keep the
// tab, search, chips and page in the URL with the API's own names, so each list only names its chips.

export type ContentTab = 'active' | 'archived'

/**
 * Each chip's API name and the values it accepts, for example `{ region: ['punjab', …] }`, or a check for chips of ids
 * that only the API knows, such as the hotels' destinations (spec M3-04 AC-2).
 */
export type ContentChips = Record<string, readonly string[] | ((value: string) => boolean)>

export type ContentListState<Chips extends ContentChips = ContentChips> = {
  tab: ContentTab
  q: string
  page: number
  chips: { [Key in keyof Chips]: ChipFilter }
  /** A date range on the list's own date (the trip runs' start, spec M6-01 AC-3), `''` for an open end. */
  range?: { from: string; to: string }
}

/** A list that filters by a date range reads `from` and `to` from the URL too. */
export type ContentListOptions = { range?: boolean }

export const CONTENT_PAGE_SIZE = 20

const keysOf = <Chips extends ContentChips>(chips: Chips) => Object.keys(chips) as (keyof Chips & string)[]

export function defaultContentList<Chips extends ContentChips>(chips: Chips): ContentListState<Chips> {
  const empty = Object.fromEntries(keysOf(chips).map((key) => [key, { values: [], mode: 'include' }]))
  return { tab: 'active', q: '', page: 1, chips: empty as unknown as ContentListState<Chips>['chips'] }
}

/** The list state from the URL; unknown values, tabs and pages are dropped. */
export function parseContentList<Chips extends ContentChips>(
  params: URLSearchParams,
  chips: Chips,
  options: ContentListOptions = {},
): ContentListState<Chips> {
  const date = (key: string) => {
    const value = params.get(key) ?? ''
    return isCalendarDate(value) ? value : ''
  }
  const page = Number(params.get('page'))
  const read = (key: string, allowed: Chips[string]): ChipFilter => ({
    values: [...new Set(params.getAll(key))].filter((value) =>
      typeof allowed === 'function' ? allowed(value) : allowed.includes(value),
    ),
    mode: params.get(`${key}Mode`) === 'exclude' ? 'exclude' : 'include',
  })
  const parsed = Object.fromEntries(keysOf(chips).map((key) => [key, read(key, chips[key]!)]))
  return {
    tab: params.get('tab') === 'archived' ? 'archived' : 'active',
    q: (params.get('q') ?? '').trim().slice(0, 100),
    page: Number.isInteger(page) && page > 0 ? page : 1,
    chips: parsed as ContentListState<Chips>['chips'],
    ...(options.range && { range: { from: date('from'), to: date('to') } }),
  }
}

/** The range's set ends, as the URL and the API name them. */
const rangeEntries = (state: ContentListState) =>
  Object.entries(state.range ?? {}).filter(([, value]) => value) as ['from' | 'to', string][]

const chipEntries = (state: ContentListState) => Object.entries(state.chips).filter(([, chip]) => chip.values.length)

/** `?tab=archived&q=…&region=punjab&regionMode=exclude&page=2`, with the defaults left out. */
export function contentListSearch(state: ContentListState): string {
  const params = new URLSearchParams()
  if (state.tab === 'archived') params.set('tab', 'archived')
  if (state.q) params.set('q', state.q)
  for (const [key, chip] of chipEntries(state)) {
    chip.values.forEach((value) => params.append(key, value))
    if (chip.mode === 'exclude') params.set(`${key}Mode`, 'exclude')
  }
  for (const [key, value] of rangeEntries(state)) params.set(key, value)
  if (state.page > 1) params.set('page', String(state.page))
  const search = params.toString()
  return search && `?${search}`
}

/** The list request: the page of 20, the search, each chip with its mode, and `archived` on the Archived tab. */
export function contentListQuery(state: ContentListState): Record<string, string | number | boolean | string[]> {
  const query: Record<string, string | number | boolean | string[]> = { page: state.page, pageSize: CONTENT_PAGE_SIZE }
  if (state.q) query.q = state.q
  for (const [key, chip] of chipEntries(state)) {
    query[key] = chip.values
    if (chip.mode === 'exclude') query[`${key}Mode`] = 'exclude'
  }
  for (const [key, value] of rangeEntries(state)) query[key] = value
  if (state.tab === 'archived') query.archived = true
  return query
}

/** A search or a chip is set: "Clear filters" shows, and an empty list is "no match". */
export const isContentFiltered = (state: ContentListState) =>
  state.q !== '' || chipEntries(state).length > 0 || rangeEntries(state).length > 0

export function clearedContentList<State extends ContentListState>(state: State): State {
  const chips = Object.fromEntries(Object.keys(state.chips).map((key) => [key, { values: [], mode: 'include' }]))
  return { ...state, q: '', page: 1, chips, ...(state.range && { range: { from: '', to: '' } }) }
}

/**
 * Puts a list's open record in the URL (`?id=`, a review's id or a booking request's number) or takes it out, keeping the filters.
 * Opening adds a history entry; closing replaces it.
 */
export function setOpenIdInUrl(id: string | null) {
  const params = new URLSearchParams(window.location.search)
  if (id) params.set('id', id)
  else params.delete('id')
  const search = params.toString()
  const url = `${window.location.pathname}${search && `?${search}`}`
  if (id) window.history.pushState(null, '', url)
  else window.history.replaceState(null, '', url)
}

// "Added by" (spec M3-10, API M3-11): the person who added a destination, hotel, vehicle or trip, or `unknown` for
// items added before the API recorded it.

export const UNKNOWN_CREATOR = 'unknown'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** The `createdBy` chip takes a person's id or `unknown`; anything else in the URL is dropped (AC-5). */
export const isCreatedByValue = (value: string) => value === UNKNOWN_CREATOR || UUID.test(value)

export type ContentCreator = { id: string; name: string }

/** "Added by Hina Raza" under a row's name and an item's title (AC-6, AC-7). */
export const addedByLine = (person: ContentCreator | null | undefined) =>
  person ? `Added by ${person.name}` : 'Added by: unknown'
