import { describe, expect, it } from 'vitest'

import {
  clearedVendorList,
  DEFAULT_VENDOR_LIST,
  isVendorFiltered,
  linkedLine,
  parseVendorList,
  typesText,
  vendorCountLine,
  type VendorDetail,
  vendorListQuery,
  vendorListSearch,
} from './vendors'

const karim: VendorDetail = {
  id: '6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f',
  code: 'TVN-001',
  name: 'Karim Hotel Skardu',
  types: ['hotel', 'restaurant'],
  contactPerson: 'Karim Baig',
  phone: '+923001234567',
  secondaryContactName: 'Abbas Baig',
  secondaryPhone: '+923451234567',
  city: 'Skardu',
  address: 'Main Bazaar, near Yadgar Chowk, Skardu',
  notes: 'Prefers WhatsApp.',
  hotels: [{ id: 'h1', name: 'Karim Hotel Skardu', slug: 'karim-hotel-skardu' }],
  vehicles: [],
  archivedAt: null,
  createdAt: '2026-11-15T09:30:00.000Z',
  updatedAt: '2026-11-28T09:30:00.000Z',
}

describe('the vendor list in the URL (spec M3-02 AC-2 to AC-6)', () => {
  it('reads the tab, search, both chips with their modes and the page', () => {
    const state = parseVendorList(
      new URLSearchParams(
        'tab=archived&q=tvn7&type=hotel&type=guide&typeMode=exclude&city=sk&city=Hunza&cityMode=exclude&page=3',
      ),
    )

    expect(state).toEqual({
      tab: 'archived',
      q: 'tvn7',
      type: { values: ['hotel', 'guide'], mode: 'exclude' },
      city: { values: ['sk', 'Hunza'], mode: 'exclude' },
      page: 3,
    })
  })

  it('drops unknown types, empty or long cities and a bad page', () => {
    const state = parseVendorList(
      new URLSearchParams(`type=spaceship&type=hotel&city=&city=${'x'.repeat(101)}&page=-1`),
    )

    expect(state.type.values).toEqual(['hotel'])
    expect(state.city.values).toEqual([])
    expect(state.page).toBe(1)
    expect(parseVendorList(new URLSearchParams(''))).toEqual(DEFAULT_VENDOR_LIST)
  })

  it('writes the state back with the defaults left out, so the plain link stays /admin/vendors', () => {
    expect(vendorListSearch(DEFAULT_VENDOR_LIST)).toBe('')
    const search = vendorListSearch({
      tab: 'archived',
      q: 'karim',
      type: { values: ['hotel', 'guide'], mode: 'exclude' },
      city: { values: ['sk'], mode: 'include' },
      page: 2,
    })
    expect(search).toBe('?tab=archived&q=karim&type=hotel&type=guide&typeMode=exclude&city=sk&page=2')
  })

  it('asks the API for 20 rows with each chip and its mode, and archived vendors on the Archived tab', () => {
    expect(vendorListQuery(DEFAULT_VENDOR_LIST)).toEqual({ page: 1, pageSize: 20 })
    expect(
      vendorListQuery({
        tab: 'archived',
        q: 'karim',
        type: { values: ['hotel'], mode: 'exclude' },
        city: { values: ['sk', 'hunza'], mode: 'include' },
        page: 2,
      }),
    ).toEqual({
      page: 2,
      pageSize: 20,
      q: 'karim',
      type: ['hotel'],
      typeMode: 'exclude',
      city: ['sk', 'hunza'],
      archived: true,
    })
  })

  it('counts a search or a chip as filtered, and clears them on the same tab', () => {
    const archived = { ...DEFAULT_VENDOR_LIST, tab: 'archived' as const }
    expect(isVendorFiltered(archived)).toBe(false)
    expect(isVendorFiltered({ ...archived, q: 'karim' })).toBe(true)
    expect(isVendorFiltered({ ...archived, city: { values: ['sk'], mode: 'include' } })).toBe(true)
    expect(clearedVendorList({ ...archived, q: 'karim', page: 3 })).toEqual(archived)
  })
})

describe('vendor texts (spec M3-02 AC-1, AC-9, AC-11)', () => {
  it('counts vendors and linked hotels and vehicles in words', () => {
    expect(vendorCountLine(42)).toBe('42 vendors')
    expect(vendorCountLine(1)).toBe('1 vendor')
    expect(linkedLine(karim)).toBe('1 hotel · 0 vehicles')
    expect(
      linkedLine({
        hotels: [],
        vehicles: [
          { id: 'v1', name: 'Prado', slug: 'prado' },
          { id: 'v2', name: 'Hiace', slug: 'hiace' },
        ],
      }),
    ).toBe('0 hotels · 2 vehicles')
  })

  it('names the types in the list order', () => {
    expect(typesText(['tour_operator', 'hotel'])).toBe('Hotel, Tour operator')
  })
})
