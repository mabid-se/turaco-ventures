import { describe, expect, it } from 'vitest'

import { contentListQuery, contentListSearch, parseContentList } from './content-list'
import { galleryChips, mediaPageLink, toMediaQuery, usedLine } from './gallery'

const parse = (search: string, canHide = true) => parseContentList(new URLSearchParams(search), galleryChips(canHide))

describe('the gallery list in the address (spec M9-04 AC-2, AC-6)', () => {
  it('turns the address into the request and back', () => {
    const search = '?q=Hunza&type=photo&used=false&hidden=true&page=2'
    const state = parse(search)

    expect(toMediaQuery(contentListQuery(state))).toEqual({
      page: 2,
      pageSize: 20,
      search: 'Hunza',
      type: 'photo',
      used: false,
      hidden: true,
    })
    expect(contentListSearch(state)).toBe(search)
  })

  it('asks only for the page without filters, and drops unknown values', () => {
    expect(toMediaQuery(contentListQuery(parse('?type=pdf&used=maybe&hidden=no')))).toEqual({ page: 1, pageSize: 20 })
  })

  it('drops the Hidden filter for a role that may not hide files', () => {
    expect(toMediaQuery(contentListQuery(parse('?hidden=true', false)))).toEqual({ page: 1, pageSize: 20 })
  })
})

describe('usedLine (spec M9-04 AC-1)', () => {
  it.each([
    [0, 'Not used'],
    [1, 'Used on 1 page'],
    [2, 'Used on 2 pages'],
  ])('%i pages: %s', (count, line) => expect(usedLine(count)).toBe(line))
})

describe('mediaPageLink (spec M9-04 AC-4)', () => {
  it("corrects a vehicle's page, and keeps the others", () => {
    expect(mediaPageLink({ kind: 'vehicle', path: '/admin/vehicles/toyota-prado' })).toBe(
      '/admin/transport/toyota-prado',
    )
    expect(mediaPageLink({ kind: 'trip', path: '/admin/trips/hunza' })).toBe('/admin/trips/hunza')
  })
})
