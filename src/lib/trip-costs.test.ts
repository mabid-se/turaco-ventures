import { describe, expect, it } from 'vitest'

import { NARAN_COSTS, SUMMER_2027 } from '@/test/handlers/trip-costs'

import { pricedOf } from './trip-cost-results'
import {
  companiesFrom,
  companyBodyOf,
  costBodyOf,
  costChangesOf,
  costFieldOf,
  firstCostError,
  inputFromVersion,
  isSameVersion,
  newCostLine,
  newVersionInput,
} from './trip-costs'

const saved = inputFromVersion(SUMMER_2027)

describe('a new version (spec M9-01 AC-3, New version)', () => {
  const input = newVersionInput(NARAN_COSTS.tripDays, ['Islamabad', 'Lahore'])

  it("starts with the trip's days, 1 vehicle, no staff and the rest empty", () => {
    expect(input).toMatchObject({
      name: '',
      days: '3',
      vehicles: '1',
      staff: '0',
      payingGuests: '',
      kmPerLitre: '',
      petrolPrice: '',
    })
  })

  it('starts with the seven lines, their prices empty', () => {
    expect(input.lines.map(({ label, type }) => [label, type])).toEqual([
      ['Booking', 'per_day'],
      ['Fuel', 'fuel'],
      ['Tax and tolls', 'fixed'],
      ['Food', 'per_person_day'],
      ['Hotel', 'per_person_night'],
      ['Jeeps', 'per_unit'],
      ['BBQ and bonfire', 'per_person'],
    ])
    expect(input.lines.every((line) => !line.price && !line.km && !line.nights && !line.quantity)).toBe(true)
    expect(new Set(input.lines.map((line) => line.key)).size).toBe(7)
  })

  it("starts with the trip's cities, without extra km, extra amount or selling price", () => {
    expect(input.cities).toEqual([
      { city: 'Islamabad', extraKm: '0', extraAmount: '0', sellingPrice: '' },
      { city: 'Lahore', extraKm: '0', extraAmount: '0', sellingPrice: '' },
    ])
  })
})

describe('what is sent (spec M9-01 AC-3, AC-6)', () => {
  it('sends each line with the fields of its type only', () => {
    const { lines } = costBodyOf(saved)

    expect(lines[0]).toEqual({ type: 'per_day', label: 'Booking', price: 22000, payingGuestsOnly: false })
    expect(lines[1]).toEqual({ type: 'fuel', label: 'Fuel', km: 640, payingGuestsOnly: false })
    expect(lines[4]).toMatchObject({ price: 1300, nights: 2 })
    expect(lines[6]).toMatchObject({ price: 5000, quantity: 5 })
    expect(lines[7]).toEqual({ type: 'per_person', label: 'BBQ and bonfire', price: 850, payingGuestsOnly: true })
  })

  it('sends an empty selling price as null', () => {
    const cities = [{ city: ' Lahore ', extraKm: '760', extraAmount: '8,000', sellingPrice: '' }]

    expect(costBodyOf({ ...saved, cities }).cities).toEqual([
      { city: 'Lahore', extraKm: 760, extraAmount: 8000, sellingPrice: null },
    ])
  })

  it('sends only what changed, a list whole', () => {
    expect(costChangesOf(saved, saved)).toEqual({})
    expect(costChangesOf({ ...saved, days: '4' }, saved)).toEqual({ days: 4 })

    const lines = saved.lines.slice(1)
    expect(costChangesOf({ ...saved, lines }, saved).lines).toHaveLength(7)
  })

  it('counts a number typed another way as the same version', () => {
    expect(isSameVersion({ ...saved, petrolPrice: ' 265 ' }, saved)).toBe(true)
    expect(isSameVersion({ ...saved, petrolPrice: '' }, saved)).toBe(false)
    expect(isSameVersion({ ...saved, lines: [...saved.lines, newCostLine('fixed')] }, saved)).toBe(false)
  })
})

describe('what the API worked out (spec M9-01 AC-4)', () => {
  const priced = pricedOf(
    SUMMER_2027,
    SUMMER_2027,
    saved.lines.map((line) => line.key),
  )
  const lineOf = (index: number) => priced.lines[saved.lines[index]!.key]

  it("gives each line the API's total and says how it is counted", () => {
    expect(lineOf(0)).toEqual({ total: 66000, how: 'PKR 22,000 x 1 vehicle x 3 days' })
    expect(lineOf(1)).toEqual({ total: 33920, how: '640 km / 5 km a litre x PKR 265 x 1 vehicle' })
    expect(lineOf(2)?.how).toBe('Counted once')
    expect(lineOf(3)?.how).toBe('PKR 1,500 x 24 people x 3 days')
    expect(lineOf(5)?.how).toBe('PKR 1,000 x 24 people x 1 night')
    expect(lineOf(6)?.how).toBe('PKR 5,000 x 5')
    expect(lineOf(7)?.how).toBe('PKR 850 x 21 paying guests')
  })
})

describe('marked fields (spec M9-01 Error behavior)', () => {
  it('finds the first marked field in the order of the page', () => {
    const errors = {
      cities: [undefined, { city: { message: 'x' } }],
      lines: [undefined, { km: { message: 'x' }, label: { message: 'x' } }],
    }

    expect(firstCostError({ ...errors, days: { message: 'x' } })).toBe('days')
    expect(firstCostError(errors)).toBe('lines.1.label')
    expect(firstCostError({ cities: errors.cities })).toBe('cities.1.city')
    expect(firstCostError({})).toBeNull()
  })

  it("knows the API's field names, and no others", () => {
    expect(costFieldOf('lines.0.price')).toBe('lines.0.price')
    expect(costFieldOf('cities.1.sellingPrice')).toBe('cities.1.sellingPrice')
    expect(costFieldOf('payingGuests')).toBe('payingGuests')
    expect(costFieldOf('tripId')).toBeNull()
    expect(costFieldOf('lines')).toBeNull()
  })
})

describe("other companies' prices (spec M9-01 AC-9)", () => {
  it('starts from the list and sends it back whole, empty city and note as null', () => {
    const companies = companiesFrom(NARAN_COSTS.companyPrices.data)

    expect(companies[0]).toEqual({
      name: 'Blue Sky Tours',
      price: '17,000',
      city: 'Islamabad',
      note: 'Facebook post, November 2026',
    })
    expect(companyBodyOf(companies)).toEqual({ companies: NARAN_COSTS.companyPrices.data })
  })
})
