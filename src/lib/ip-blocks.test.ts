import { describe, expect, it } from 'vitest'

import {
  blockEndsAt,
  blockedListQuery,
  ipBlocksSearch,
  NO_BLOCKED_FILTERS,
  NO_REFUSED_FILTERS,
  parseIpBlocksView,
  refusedListQuery,
} from './ip-blocks'

const parse = (search: string) => parseIpBlocksView(new URLSearchParams(search))

describe('parseIpBlocksView (spec M7-09 AC-2)', () => {
  it('opens the Blocked tab with no filters by default', () => {
    expect(parse('')).toEqual({ tab: 'blocked', blocked: NO_BLOCKED_FILTERS, refused: NO_REFUSED_FILTERS })
  })

  it("reads the Blocked tab's filters and page", () => {
    expect(parse('status=active&kind=manual&ip=203.0.113.50&page=2').blocked).toEqual({
      status: 'active',
      kind: 'manual',
      ip: '203.0.113.50',
      page: 2,
    })
  })

  it("reads the Refused requests tab's filters and page", () => {
    expect(parse('tab=refused&from=2026-12-01&to=2026-12-13&ip=203.0.113.50&reason=turnstile&page=3')).toEqual({
      tab: 'refused',
      blocked: NO_BLOCKED_FILTERS,
      refused: { from: '2026-12-01', to: '2026-12-13', ip: '203.0.113.50', reason: 'turnstile', page: 3 },
    })
  })

  it('drops unknown tabs, statuses, kinds, reasons, bad dates and pages', () => {
    expect(parse('tab=other&status=gone&kind=robot&page=-1')).toEqual(parse(''))
    expect(parse('tab=refused&reason=spam&from=12/01/2026&page=x').refused).toEqual(NO_REFUSED_FILTERS)
  })
})

describe('ipBlocksSearch (spec M7-09 AC-2)', () => {
  it('leaves the defaults out', () => {
    expect(ipBlocksSearch(parse(''))).toBe('')
  })

  it("writes only the open tab's filters", () => {
    const view = parse('status=ended&page=2')
    expect(ipBlocksSearch(view)).toBe('?status=ended&page=2')
    expect(ipBlocksSearch({ ...view, tab: 'refused', refused: { ...NO_REFUSED_FILTERS, reason: 'rate_limit' } })).toBe(
      '?tab=refused&reason=rate_limit',
    )
  })
})

describe('the list requests (spec M7-09 API contract)', () => {
  it('asks for 20 blocks a page with the set filters', () => {
    expect(blockedListQuery({ ...NO_BLOCKED_FILTERS, kind: 'automatic' })).toEqual({
      page: 1,
      pageSize: 20,
      kind: 'automatic',
    })
  })

  it('asks for 20 refused requests a page with the set filters', () => {
    expect(refusedListQuery({ ...NO_REFUSED_FILTERS, from: '2026-12-01', ip: '203.0.113.50', page: 2 })).toEqual({
      page: 2,
      pageSize: 20,
      from: '2026-12-01',
      ip: '203.0.113.50',
    })
  })
})

describe('blockEndsAt (spec M7-09 Q2 A)', () => {
  const now = new Date('2026-12-13T09:00:00.000Z')

  it('ends 1, 7 or 30 days from now', () => {
    expect(blockEndsAt('1', now)).toBe('2026-12-14T09:00:00.000Z')
    expect(blockEndsAt('7', now)).toBe('2026-12-20T09:00:00.000Z')
    expect(blockEndsAt('30', now)).toBe('2027-01-12T09:00:00.000Z')
  })

  it('has no end until someone unblocks it', () => {
    expect(blockEndsAt('', now)).toBeUndefined()
  })
})
