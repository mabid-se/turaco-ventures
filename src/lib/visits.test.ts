import { describe, expect, it } from 'vitest'

import { guestVisit, registeredVisit } from '@/test/handlers/visits'

import {
  cameFrom,
  consentCookie,
  consentState,
  endVisitCookie,
  mayReportVisits,
  isVisitFiltered,
  NO_VISIT_FILTERS,
  parseVisitFilters,
  readVisitCookie,
  reportsVisits,
  visitCookie,
  visitFiltersSearch,
  visitListQuery,
  visitPlace,
  visitReport,
  visitStart,
} from './visits'

const MINUTE = 60_000
const NOW = Date.UTC(2026, 11, 13, 9, 0)
const ID = '3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e'
const newId = () => 'new-id'

describe('the visitors list filters (spec M7-08 AC-3)', () => {
  it('reads every filter and the page from the URL, dropping bad values', () => {
    const params = new URLSearchParams(
      'from=2026-12-01&to=2026-12-31&visitor=guest&country=PK&city=Lahore&campaign=winter-hunza&ip=39.32.0.1&q=amna&bots=true&page=2',
    )

    expect(parseVisitFilters(params)).toEqual({
      from: '2026-12-01',
      to: '2026-12-31',
      visitor: 'guest',
      country: 'PK',
      city: 'Lahore',
      campaign: 'winter-hunza',
      ip: '39.32.0.1',
      q: 'amna',
      bots: true,
      page: 2,
    })
    expect(parseVisitFilters(new URLSearchParams('from=yesterday&visitor=robot&page=-1&bots=yes'))).toEqual(
      NO_VISIT_FILTERS,
    )
  })

  it('writes the set filters back to the URL, leaving the defaults out', () => {
    expect(visitFiltersSearch(NO_VISIT_FILTERS)).toBe('')
    expect(
      visitFiltersSearch({ ...NO_VISIT_FILTERS, visitor: 'registered', city: 'Lahore', bots: true, page: 3 }),
    ).toBe('?visitor=registered&city=Lahore&bots=true&page=3')
  })

  it('asks the API for 20 a page with the set filters, and bots only when shown', () => {
    expect(visitListQuery(NO_VISIT_FILTERS)).toEqual({ page: 1, pageSize: 20 })
    expect(visitListQuery({ ...NO_VISIT_FILTERS, from: '2026-12-01', campaign: 'winter-hunza', bots: true })).toEqual({
      page: 1,
      pageSize: 20,
      from: '2026-12-01',
      campaign: 'winter-hunza',
      includeBots: true,
    })
  })

  it('counts a filter as set for "No visits match", but not the bots switch alone', () => {
    expect(isVisitFiltered(NO_VISIT_FILTERS)).toBe(false)
    expect(isVisitFiltered({ ...NO_VISIT_FILTERS, bots: true })).toBe(false)
    expect(isVisitFiltered({ ...NO_VISIT_FILTERS, ip: '39.32.0.1' })).toBe(true)
  })
})

describe('a visit row (spec M7-08 AC-2, UI states)', () => {
  it('shows the place once per name, or Unknown', () => {
    expect(visitPlace(registeredVisit().location)).toBe('Islamabad, Pakistan')
    expect(
      visitPlace({ ...registeredVisit().location!, city: 'Lahore', province: 'Punjab', country: 'Pakistan' }),
    ).toBe('Lahore, Punjab, Pakistan')
    expect(visitPlace(null)).toBe('Unknown')
  })

  it('names the campaign, else the referring site, else Direct', () => {
    expect(cameFrom(registeredVisit())).toBe('winter-hunza')
    expect(cameFrom(guestVisit)).toBe('google.com')
    expect(cameFrom({ ...guestVisit, referrer: null })).toBe('Direct')
  })
})

describe('the visit cookie (spec M7-08 AC-6, AC-7)', () => {
  it('reports from every page except /admin and /status (Q2 B)', () => {
    expect(['/', '/trips/hunza-valley', '/account', '/q/abc123', '/administrator'].map(reportsVisits)).toEqual([
      true,
      true,
      true,
      true,
      true,
    ])
    expect(['/admin', '/admin/leads', '/status'].map(reportsVisits)).toEqual([false, false, false])
  })

  it('is a browser-session cookie (no end date) holding the visit id and the time', () => {
    expect(visitCookie(ID, NOW, true)).toBe(`turaco_visit=${ID}.${NOW}; Path=/; SameSite=Lax; Secure`)
    expect(visitCookie(ID, NOW, false)).toBe(`turaco_visit=${ID}.${NOW}; Path=/; SameSite=Lax`)
    expect(readVisitCookie(`theme=dark; turaco_visit=${ID}.${NOW}`)).toEqual({ id: ID, seenAt: NOW })
    expect(readVisitCookie('turaco_visit=broken')).toBeNull()
    expect(readVisitCookie('')).toBeNull()
  })

  it('starts a new visit without a cookie or after 30 minutes idle, else keeps the same one', () => {
    expect(visitStart('', NOW, newId)).toEqual({ id: 'new-id', isNew: true })
    expect(visitStart(`turaco_visit=${ID}.${NOW - 29 * MINUTE}`, NOW, newId)).toEqual({ id: ID, isNew: false })
    expect(visitStart(`turaco_visit=${ID}.${NOW - 31 * MINUTE}`, NOW, newId)).toEqual({ id: 'new-id', isNew: true })
  })
})

describe('the visit report (spec M7-08 AC-8)', () => {
  it('holds the first page, the referring site and the campaign tags', () => {
    const href =
      'https://turacoventures.vercel.app/trips/hunza-valley?utm_source=facebook&utm_medium=paid&utm_campaign=winter-hunza&fbclid=x'

    expect(visitReport(ID, href, 'https://www.facebook.com/some/post?id=1')).toEqual({
      visitId: ID,
      path: '/trips/hunza-valley',
      referrer: 'https://www.facebook.com',
      utmSource: 'facebook',
      utmMedium: 'paid',
      utmCampaign: 'winter-hunza',
    })
  })

  it('hides a share link token and leaves out this site and empty tags', () => {
    const report = visitReport(
      ID,
      'https://turacoventures.vercel.app/q/abc123?utm_source=',
      'https://turacoventures.vercel.app/trips',
    )

    expect(report).toEqual({ visitId: ID, path: '/q/[token]' })
  })
})

describe('the privacy choice (spec M7-10 AC-1 to AC-5, AC-7)', () => {
  const REGION = 'turaco_region=1'

  it('asks a visitor from the region list who has not chosen', () => {
    expect(consentState(REGION)).toBe('ask')
    expect(consentState(`theme=dark; ${REGION}; turaco_visit=abc.1`)).toBe('ask')
  })

  it('keeps the choice, from any country', () => {
    expect(consentState(`${REGION}; turaco_consent=yes`)).toBe('yes')
    expect(consentState(`${REGION}; turaco_consent=no`)).toBe('no')
    expect(consentState('turaco_consent=no')).toBe('no')
  })

  it('does not ask anyone else (Pakistan, or no country in local development)', () => {
    expect(consentState('')).toBe('none')
    expect(consentState('turaco_consent=maybe')).toBe('none')
  })

  it('reports visits only after Allow, or where nobody is asked', () => {
    expect(mayReportVisits('turaco_region=1')).toBe(false)
    expect(mayReportVisits('turaco_region=1; turaco_consent=yes')).toBe(true)
    expect(mayReportVisits('turaco_consent=no')).toBe(false)
    expect(mayReportVisits('')).toBe(true)
  })

  it('keeps the choice for 12 months (Q2 A)', () => {
    expect(consentCookie('yes', true)).toBe('turaco_consent=yes; Path=/; Max-Age=31536000; SameSite=Lax; Secure')
    expect(consentCookie('no', false)).toBe('turaco_consent=no; Path=/; Max-Age=31536000; SameSite=Lax')
  })

  it('removes the visit cookie when the visitor changes to No thanks (AC-7)', () => {
    expect(endVisitCookie()).toBe('turaco_visit=; Path=/; Max-Age=0; SameSite=Lax')
  })
})
