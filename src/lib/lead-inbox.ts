import type { paths } from '@/lib/api/generated/schema'
import { isCalendarDate } from '@/lib/format/formatCalendarDate'
import {
  FINISHED_LEAD_STATUSES,
  LEAD_REQUEST_TYPE_LABELS,
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_ITEMS,
  type LeadListItem,
  type LeadSource,
  type LeadStatus,
  OPEN_LEAD_STATUSES,
} from '@/lib/leads'

// The leads inbox's search, filters, sort and page, kept in the URL with the API's own names (spec M2-05 AC-7).

export type LeadListQuery = NonNullable<paths['/api/v1/admin/leads']['get']['parameters']['query']>
export type FilterMode = 'include' | 'exclude'
export type ChipFilter<Value extends string = string> = { values: Value[]; mode: FilterMode }
export type LeadRequestType = LeadListItem['requestType']
export type LeadSortKey = 'received_on' | 'name' | 'travel_dates'
export type SortOrder = 'asc' | 'desc'
export type LeadSort = { key: LeadSortKey; order: SortOrder }
export type StatusTab = 'open' | 'new' | 'finished' | 'all'
/** The table (M2-05) or the board (spec M4-01 AC-1); no `view` in the URL means the table. */
export type LeadView = 'table' | 'board'
export const PAGE_SIZES = [10, 20, 50] as const
export type PageSize = (typeof PAGE_SIZES)[number]

export type LeadInboxState = {
  q: string
  status: ChipFilter<LeadStatus>
  assignee: ChipFilter
  source: ChipFilter<LeadSource>
  requestType: ChipFilter<LeadRequestType>
  /** Trip ids or `none` (spec M4-08 AC-9). */
  trip: ChipFilter
  /** Exact cities or `none`, only from a dashboard link (spec M4-08 AC-11); `city` stays "contains". */
  cityIs: ChipFilter
  city: string
  destination: string
  createdFrom: string
  createdTo: string
  travelFrom: string
  travelTo: string
  /** null: the API's own order, newest received first. */
  sort: LeadSort | null
  pageSize: PageSize
  page: number
  view: LeadView
}

export type ChipKey = 'status' | 'assignee' | 'source' | 'requestType' | 'trip' | 'cityIs'
export type TextKey = 'q' | 'city' | 'destination' | 'createdFrom' | 'createdTo' | 'travelFrom' | 'travelTo'

const TEXT_KEYS: readonly TextKey[] = ['q', 'city', 'destination', 'createdFrom', 'createdTo', 'travelFrom', 'travelTo']
const DATE_KEYS: readonly TextKey[] = ['createdFrom', 'createdTo', 'travelFrom', 'travelTo']
const CHIP_KEYS: readonly ChipKey[] = ['status', 'assignee', 'source', 'requestType', 'trip', 'cityIs']
/** Every chip but the status, which has its own default (the Open tab). */
type OtherChips = Pick<LeadInboxState, Exclude<ChipKey, 'status'>>
/** No status in the URL means the Open tab, so the All tab writes this word instead (spec M2-05 AC-3). */
const ALL_STATUSES = 'all'

const TAB_STATUSES: Record<StatusTab, readonly LeadStatus[]> = {
  open: OPEN_LEAD_STATUSES,
  new: ['new'],
  finished: FINISHED_LEAD_STATUSES,
  all: [],
}

/** Each sort's own first order: newest received first, names A to Z, soonest dates first. */
const FIRST_ORDER: Record<LeadSortKey, SortOrder> = { received_on: 'desc', name: 'asc', travel_dates: 'asc' }

const include = <Value extends string>(values: readonly Value[]): ChipFilter<Value> => ({
  values: [...values],
  mode: 'include',
})

export const DEFAULT_INBOX: LeadInboxState = {
  q: '',
  status: include(OPEN_LEAD_STATUSES),
  ...(Object.fromEntries(CHIP_KEYS.slice(1).map((key) => [key, include<string>([])])) as OtherChips),
  city: '',
  destination: '',
  createdFrom: '',
  createdTo: '',
  travelFrom: '',
  travelTo: '',
  sort: null,
  pageSize: 20,
  page: 1,
  view: 'table',
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const ALLOWED: Record<ChipKey, (value: string) => boolean> = {
  status: (value) => value in LEAD_STATUS_ITEMS,
  assignee: (value) => value === 'me' || value === 'none' || UUID.test(value),
  source: (value) => value in LEAD_SOURCE_LABELS,
  requestType: (value) => value in LEAD_REQUEST_TYPE_LABELS,
  trip: (value) => value === 'none' || UUID.test(value),
  cityIs: (value) => value.trim().length > 0 && value.length <= 100,
}

function readChip(params: URLSearchParams, key: ChipKey): ChipFilter {
  const values = [...new Set(params.getAll(key).filter(ALLOWED[key]))]
  return { values, mode: params.get(`${key}Mode`) === 'exclude' ? 'exclude' : 'include' }
}

function readText(params: URLSearchParams, key: TextKey): string {
  const value = (params.get(key) ?? '').trim().slice(0, 100)
  if (DATE_KEYS.includes(key)) return isCalendarDate(value) ? value : ''
  return value
}

function readSort(params: URLSearchParams): LeadSort | null {
  const key = params.get('sort')
  if (key !== 'received_on' && key !== 'name' && key !== 'travel_dates') return null
  const order = params.get('order')
  return { key, order: order === 'asc' || order === 'desc' ? order : FIRST_ORDER[key] }
}

/** The inbox state from the URL; unknown or malformed values are dropped (spec M2-05 AC-7). */
export function parseLeadInbox(params: URLSearchParams): LeadInboxState {
  const status = params.getAll('status').includes(ALL_STATUSES) ? include([]) : readChip(params, 'status')
  const hasStatus = status.values.length > 0 || params.getAll('status').includes(ALL_STATUSES)
  const pageSize = Number(params.get('pageSize'))
  const page = Number(params.get('page'))
  const sort = readSort(params)
  return {
    ...(Object.fromEntries(TEXT_KEYS.map((key) => [key, readText(params, key)])) as Record<TextKey, string>),
    status: (hasStatus ? status : DEFAULT_INBOX.status) as ChipFilter<LeadStatus>,
    ...(Object.fromEntries(CHIP_KEYS.slice(1).map((key) => [key, readChip(params, key)])) as OtherChips),
    sort: sort && sort.key === 'received_on' && sort.order === 'desc' ? null : sort,
    pageSize: PAGE_SIZES.find((size) => size === pageSize) ?? DEFAULT_INBOX.pageSize,
    page: Number.isInteger(page) && page > 0 ? page : 1,
    view: params.get('view') === 'board' ? 'board' : 'table',
  }
}

const sameValues = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((value) => b.includes(value))

/** The tab that matches the status filter exactly, or null (spec M2-05 Assumptions). */
export function statusTabOf(state: LeadInboxState): StatusTab | null {
  if (state.status.mode === 'exclude' && state.status.values.length > 0) return null
  const tabs = Object.keys(TAB_STATUSES) as StatusTab[]
  return tabs.find((tab) => sameValues(TAB_STATUSES[tab], state.status.values)) ?? null
}

export const withStatusTab = (state: LeadInboxState, tab: StatusTab): LeadInboxState => ({
  ...state,
  status: include(TAB_STATUSES[tab]),
  page: 1,
})

/** `?q=…&status=…`, with the defaults left out, so the plain inbox link stays `/admin/leads`. */
export function leadInboxSearch(state: LeadInboxState): string {
  const params = new URLSearchParams()
  if (state.q) params.set('q', state.q)
  for (const key of CHIP_KEYS) {
    const chip = state[key]
    if (key === 'status' && statusTabOf(state) === 'open') continue
    if (key === 'status' && chip.values.length === 0) params.append('status', ALL_STATUSES)
    chip.values.forEach((value) => params.append(key, value))
    if (chip.mode === 'exclude' && chip.values.length > 0) params.set(`${key}Mode`, 'exclude')
  }
  for (const key of TEXT_KEYS.slice(1)) if (state[key]) params.set(key, state[key])
  if (state.sort) {
    params.set('sort', state.sort.key)
    params.set('order', state.sort.order)
  }
  if (state.pageSize !== DEFAULT_INBOX.pageSize) params.set('pageSize', String(state.pageSize))
  if (state.page > 1) params.set('page', String(state.page))
  if (state.view === 'board') params.set('view', 'board')
  const search = params.toString()
  return search && `?${search}`
}

/** The `listLeads` query for a state: every chip with its mode, the sort, page and page size (spec M2-05 AC-4 to AC-6). */
export function leadListQuery(state: LeadInboxState): LeadListQuery {
  const query: LeadListQuery = { page: state.page, pageSize: state.pageSize }
  for (const key of CHIP_KEYS) {
    const chip = state[key]
    if (chip.values.length === 0) continue
    Object.assign(query, { [key]: chip.values })
    if (chip.mode === 'exclude') Object.assign(query, { [`${key}Mode`]: 'exclude' })
  }
  for (const key of TEXT_KEYS) if (state[key]) Object.assign(query, { [key]: state[key] })
  if (state.sort) Object.assign(query, { sort: state.sort.key, order: state.sort.order })
  return query
}

/** Anything but the sort, page size and page differs from the plain inbox: "Clear filters" shows (spec M2-05 AC-4). */
export const isFiltered = (state: LeadInboxState) =>
  leadInboxSearch({ ...state, sort: null, pageSize: DEFAULT_INBOX.pageSize, page: 1, view: 'table' }) !== ''

/** Back to the Open tab on page 1, keeping the sort and rows per page (Q4 A). */
export const clearedInbox = (state: LeadInboxState): LeadInboxState => {
  return { ...DEFAULT_INBOX, sort: state.sort, pageSize: state.pageSize, view: state.view }
}

/** The board's statuses: those in the status filter, in the status order (spec M4-01 AC-2, Q3 A). */
export function boardStatuses(state: LeadInboxState): LeadStatus[] {
  const { values, mode } = state.status
  const order = [...OPEN_LEAD_STATUSES, ...FINISHED_LEAD_STATUSES]
  return values.length === 0 ? order : order.filter((status) => values.includes(status) === (mode === 'include'))
}

/** One status's `listLeads` query: the board's filters and sort, 20 a page (spec M4-01 AC-5, AC-6). */
export function boardColumnQuery(state: LeadInboxState, status: LeadStatus, page: number): LeadListQuery {
  return leadListQuery({ ...state, status: include([status]), page, pageSize: 20 })
}

/** A header press: a new column starts in its own order, the current one flips; back to the default is null. */
export function nextLeadSort(sort: LeadSort | null, key: LeadSortKey): LeadSort | null {
  const current = sort ?? { key: 'received_on', order: 'desc' }
  const next: LeadSort =
    current.key === key ? { key, order: current.order === 'asc' ? 'desc' : 'asc' } : { key, order: FIRST_ORDER[key] }
  return next.key === 'received_on' && next.order === 'desc' ? null : next
}

/** The sort menu's value for a sort ("received_on:desc" for the default). */
export const sortValueOf = (sort: LeadSort | null) => `${sort?.key ?? 'received_on'}:${sort?.order ?? 'desc'}`

export const SORT_OPTIONS = [
  { value: 'received_on:desc', label: 'Newest first' },
  { value: 'received_on:asc', label: 'Oldest first' },
  { value: 'name:asc', label: 'Name A to Z' },
  { value: 'name:desc', label: 'Name Z to A' },
  { value: 'travel_dates:asc', label: 'Expected date, soonest' },
  { value: 'travel_dates:desc', label: 'Expected date, latest' },
] as const

/** The sort for a sort menu value; null for the default. */
export function sortFromValue(value: string): LeadSort | null {
  const [key, order] = value.split(':')
  return readSort(new URLSearchParams({ sort: key ?? '', order: order ?? '' }))
}

/** "Source", "Source: Website +1" or "Source: not Facebook" (spec M2-05 AC-5). */
export function chipLabel(name: string, chip: ChipFilter, labels: Record<string, string>): string {
  const [first, ...rest] = chip.values
  if (!first) return name
  const more = rest.length > 0 ? ` +${rest.length}` : ''
  const not = chip.mode === 'exclude' ? 'not ' : ''
  return `${name}: ${not}${labels[first] ?? first}${more}`
}
