import type { components, operations } from '@/lib/api/generated/schema'
import { isCalendarDate } from '@/lib/format/formatCalendarDate'

// Refused requests and IP blocks (spec M7-09): the `/admin/ip-blocks` tabs, filters and labels.

export type IpBlock = components['schemas']['IpBlockDto']
export type RefusedRequest = components['schemas']['RefusedRequestDto']
export type RefusalReason = components['schemas']['RefusalReason']
type IpBlockStatus = components['schemas']['IpBlockStatus']
type IpBlockKind = components['schemas']['IpBlockKind']
type BlockedListQuery = NonNullable<operations['listIpBlocks']['parameters']['query']>
type RefusedListQuery = NonNullable<operations['listRefusedRequests']['parameters']['query']>

export type IpBlocksTab = 'blocked' | 'refused'

/** The Blocked tab's filters and page (AC-3); `''` is an unset filter. */
export type BlockedFilters = { status: IpBlockStatus | ''; kind: IpBlockKind | ''; ip: string; page: number }
/** The Refused requests tab's filters and page (AC-4). */
export type RefusedFilters = { from: string; to: string; ip: string; reason: RefusalReason | ''; page: number }
/** The open tab and each tab's filters; the URL holds only the open tab's (AC-2). */
export type IpBlocksView = { tab: IpBlocksTab; blocked: BlockedFilters; refused: RefusedFilters }

export const NO_BLOCKED_FILTERS: BlockedFilters = { status: '', kind: '', ip: '', page: 1 }
export const NO_REFUSED_FILTERS: RefusedFilters = { from: '', to: '', ip: '', reason: '', page: 1 }

/** The refusal reasons in plain words (spec M7-09 UI states), in the API's order. */
export const REFUSAL_REASONS: Record<RefusalReason, string> = {
  rate_limit: 'Too many requests',
  auth_rate_limit: 'Too many sign-in attempts',
  turnstile: 'Failed spam check',
}

/** How long a manual block lasts, in days; `''` until someone unblocks it (Q2 A). */
export const BLOCK_LENGTHS = [
  { value: '1', label: '1 day' },
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '', label: 'Until unblocked' },
] as const

const LIST_PAGE_SIZE = 20
const STATUSES: readonly string[] = ['active', 'ended'] satisfies IpBlockStatus[]
const KINDS: readonly string[] = ['automatic', 'manual'] satisfies IpBlockKind[]
const REASONS: readonly string[] = Object.keys(REFUSAL_REASONS)

const pick = <Value extends string>(value: string | null, allowed: readonly string[]) =>
  (value && allowed.includes(value) ? value : '') as Value | ''

/** The tab and its filters from the URL; unknown values, bad dates and pages are dropped. */
export function parseIpBlocksView(params: URLSearchParams): IpBlocksView {
  const text = (key: string) => (params.get(key) ?? '').trim().slice(0, 100)
  const date = (key: string) => (isCalendarDate(text(key)) ? text(key) : '')
  const number = Number(params.get('page'))
  const page = Number.isInteger(number) && number > 0 ? number : 1
  if (params.get('tab') === 'refused') {
    const refused = { from: date('from'), to: date('to'), ip: text('ip'), page }
    return {
      tab: 'refused',
      blocked: NO_BLOCKED_FILTERS,
      refused: { ...refused, reason: pick<RefusalReason>(params.get('reason'), REASONS) },
    }
  }
  const blocked = {
    status: pick<IpBlockStatus>(params.get('status'), STATUSES),
    kind: pick<IpBlockKind>(params.get('kind'), KINDS),
    ip: text('ip'),
    page,
  }
  return { tab: 'blocked', blocked, refused: NO_REFUSED_FILTERS }
}

/** The set filters, in the API's order. */
const setOf = <Filters extends Record<string, string | number>>(filters: Filters, keys: readonly (keyof Filters)[]) =>
  keys.filter((key) => filters[key]).map((key): [string, string] => [String(key), String(filters[key])])
const blockedSet = (filters: BlockedFilters) => setOf(filters, ['status', 'kind', 'ip'])
const refusedSet = (filters: RefusedFilters) => setOf(filters, ['from', 'to', 'ip', 'reason'])

/** `?tab=refused&reason=turnstile&page=2`: the open tab's filters, with the defaults left out. */
export function ipBlocksSearch(view: IpBlocksView): string {
  const isRefused = view.tab === 'refused'
  const filters = isRefused ? view.refused : view.blocked
  const params = new URLSearchParams(
    isRefused ? [['tab', 'refused'], ...refusedSet(view.refused)] : blockedSet(view.blocked),
  )
  if (filters.page > 1) params.set('page', String(filters.page))
  const search = params.toString()
  return search && `?${search}`
}

export const blockedListQuery = (filters: BlockedFilters): BlockedListQuery => ({
  page: filters.page,
  pageSize: LIST_PAGE_SIZE,
  ...Object.fromEntries(blockedSet(filters)),
})

export const refusedListQuery = (filters: RefusedFilters): RefusedListQuery => ({
  page: filters.page,
  pageSize: LIST_PAGE_SIZE,
  ...Object.fromEntries(refusedSet(filters)),
})

/** A filter is set, so an empty list is "Nothing matches" (AC-8). */
export const isBlockedFiltered = (filters: BlockedFilters) => blockedSet(filters).length > 0
export const isRefusedFiltered = (filters: RefusedFilters) => refusedSet(filters).length > 0

/** The block's end, the chosen number of days from now, or none (Q2 A). */
export function blockEndsAt(days: string, now: Date): string | undefined {
  if (!days) return undefined
  return new Date(now.getTime() + Number(days) * 24 * 60 * 60_000).toISOString()
}
