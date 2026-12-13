import type { components, operations } from '@/lib/api/generated/schema'
import { isCalendarDate } from '@/lib/format/formatCalendarDate'

// The visitor log (spec M7-08): the `/admin/visitors` filters, and the browser's visit cookie and report.

export type Visit = components['schemas']['VisitDto']
export type VisitorKind = components['schemas']['VisitorKind']
type VisitLocation = components['schemas']['VisitLocationDto']
type VisitReport = components['schemas']['ReportVisitDto']
type VisitListQuery = NonNullable<operations['listVisits']['parameters']['query']>

const VISIT_PAGE_SIZE = 20
const TEXT_FILTERS = ['country', 'city', 'campaign', 'ip', 'q'] as const
const VISITOR_KINDS: readonly string[] = ['guest', 'registered'] satisfies VisitorKind[]

/** The list's filters and page, as the URL keeps them (AC-3); `''` is an unset filter. */
export type VisitFilters = {
  from: string
  to: string
  visitor: VisitorKind | ''
  country: string
  city: string
  campaign: string
  ip: string
  q: string
  bots: boolean
  page: number
}

export const NO_VISIT_FILTERS: VisitFilters = {
  from: '',
  to: '',
  visitor: '',
  country: '',
  city: '',
  campaign: '',
  ip: '',
  q: '',
  bots: false,
  page: 1,
}

/** The filters from the URL; bad dates, kinds and pages are dropped. */
export function parseVisitFilters(params: URLSearchParams): VisitFilters {
  const date = (key: string) => {
    const value = params.get(key) ?? ''
    return isCalendarDate(value) ? value : ''
  }
  const visitor = params.get('visitor') ?? ''
  const page = Number(params.get('page'))
  const texts = Object.fromEntries(TEXT_FILTERS.map((key) => [key, (params.get(key) ?? '').trim().slice(0, 100)]))
  return {
    ...NO_VISIT_FILTERS,
    ...texts,
    from: date('from'),
    to: date('to'),
    visitor: VISITOR_KINDS.includes(visitor) ? (visitor as VisitorKind) : '',
    bots: params.get('bots') === 'true',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

/** The set filters in the API's order: dates, visitor kind, then the text filters. */
const setFilters = (filters: VisitFilters) =>
  (['from', 'to', 'visitor', ...TEXT_FILTERS] as const)
    .filter((key) => filters[key])
    .map((key): [string, string] => [key, filters[key]])

/** `?visitor=guest&city=Lahore&bots=true&page=2`, with the defaults left out. */
export function visitFiltersSearch(filters: VisitFilters): string {
  const params = new URLSearchParams(setFilters(filters))
  if (filters.bots) params.set('bots', 'true')
  if (filters.page > 1) params.set('page', String(filters.page))
  const search = params.toString()
  return search && `?${search}`
}

/** The list request: 20 a page, the set filters, and bots only when shown. */
export function visitListQuery(filters: VisitFilters): VisitListQuery {
  return {
    page: filters.page,
    pageSize: VISIT_PAGE_SIZE,
    ...Object.fromEntries(setFilters(filters)),
    ...(filters.bots && { includeBots: true }),
  }
}

/** A filter is set, so an empty list is "No visits match"; showing bots only adds visits. */
export const isVisitFiltered = (filters: VisitFilters) => setFilters(filters).length > 0

/** "Lahore, Punjab, Pakistan", each name once ("Islamabad, Pakistan"), or "Unknown". */
export function visitPlace(location: VisitLocation | null) {
  const names = [location?.city, location?.province, location?.country].filter((name): name is string => !!name)
  return names.length ? [...new Set(names)].join(', ') : 'Unknown'
}

/** The campaign, else the referring site ("google.com"), else "Direct". */
export function cameFrom(visit: Pick<Visit, 'utmCampaign' | 'referrer'>) {
  if (visit.utmCampaign) return visit.utmCampaign
  if (visit.referrer) return new URL(visit.referrer).hostname.replace(/^www\./, '')
  return 'Direct'
}

// The browser's side (AC-6 to AC-8).

const VISIT_COOKIE = 'turaco_visit'
/** A page opened after this long without one starts a new visit (the usual analytics rule). */
const VISIT_IDLE_MS = 30 * 60_000

/** Every page reports a visit except the staff's admin pages and `/status` (Q2 B). */
export const reportsVisits = (pathname: string) => !/^\/(admin|status)(\/|$)/.test(pathname)

/** The visit id and the time of its last page, from `document.cookie`, or null. */
export function readVisitCookie(cookies: string) {
  const match = cookies.match(new RegExp(`(?:^|; )${VISIT_COOKIE}=([^.;]+)\\.(\\d+)(?:;|$)`))
  return match ? { id: match[1]!, seenAt: Number(match[2]) } : null
}

/** A cookie with no end date, so the browser drops it when it closes (AC-7). */
export function visitCookie(id: string, now: number, secure: boolean) {
  return `${VISIT_COOKIE}=${id}.${now}; Path=/; SameSite=Lax${secure ? '; Secure' : ''}`
}

/** Removes the visit cookie when the visitor says No thanks after an Allow (spec M7-10 AC-7). */
export const endVisitCookie = () => `${VISIT_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`

/** Set by `proxy.ts` for a visitor whose country is on the privacy choice list (spec M7-10 AC-1). */
export const REGION_COOKIE = 'turaco_region'
/**
 * Countries whose visitors are asked before their visit is counted (spec M7-10 UI states), as Vercel's
 * `x-vercel-ip-country` names them: the 27 EU countries, Iceland, Liechtenstein, Norway, the UK and Switzerland.
 */
export const CONSENT_REGION_COUNTRIES =
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ')
const CONSENT_COOKIE = 'turaco_consent'
/** The choice is kept 12 months, then the banner asks again (spec M7-10 Q2 A). */
const CONSENT_MAX_AGE_SECONDS = 365 * 24 * 60 * 60

export type ConsentChoice = 'yes' | 'no'
/** `ask`: from the region list and not chosen yet; `none`: nobody asks (Pakistan, local development). */
export type ConsentState = ConsentChoice | 'ask' | 'none'

const cookieValue = (cookies: string, name: string) => cookies.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1]

/** Where this browser stands on the privacy choice (spec M7-10 AC-1, AC-5). A choice counts from any country. */
export function consentState(cookies: string): ConsentState {
  const choice = cookieValue(cookies, CONSENT_COOKIE)
  if (choice === 'yes' || choice === 'no') return choice
  return cookieValue(cookies, REGION_COOKIE) ? 'ask' : 'none'
}

/** Visits are reported after Allow, or where nobody is asked; never before a choice or after No thanks (AC-2, AC-4). */
export const mayReportVisits = (cookies: string) => ['yes', 'none'].includes(consentState(cookies))

export const consentCookie = (choice: ConsentChoice, secure: boolean) =>
  `${CONSENT_COOKIE}=${choice}; Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secure ? '; Secure' : ''}`

/** The visit this page belongs to: the cookie's, or a new one without a cookie or after 30 minutes idle. */
export function visitStart(cookies: string, now: number, newId: () => string) {
  const current = readVisitCookie(cookies)
  if (current && now - current.seenAt <= VISIT_IDLE_MS) return { id: current.id, isNew: false }
  return { id: newId(), isNew: true }
}

/** The report (AC-8): the first page without its query (a share link's token hidden), the other site, the tags. */
export function visitReport(visitId: string, href: string, referrer: string): VisitReport {
  const url = new URL(href)
  const from = referrer && URL.canParse(referrer) ? new URL(referrer).origin : ''
  const tag = (name: string) => url.searchParams.get(name)?.trim().slice(0, 200) || undefined
  const report: VisitReport = {
    visitId,
    path: url.pathname.replace(/^\/q\/[^/]+/, '/q/[token]').slice(0, 500),
    referrer: from && from !== url.origin ? from : undefined,
    utmSource: tag('utm_source'),
    utmMedium: tag('utm_medium'),
    utmCampaign: tag('utm_campaign'),
  }
  return Object.fromEntries(Object.entries(report).filter(([, value]) => value !== undefined)) as VisitReport
}
