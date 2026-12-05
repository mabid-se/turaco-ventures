import { describe, expect, it } from 'vitest'

import { KARIM_HOTEL } from '@/test/handlers/admin-hotels'
import { PRADO } from '@/test/handlers/admin-vehicles'

import { pricedAs, rateBody, rateDefaults, rateLine, rateSchema, rateValidity } from './rates'

const errorsOf = (result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((result.error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message]))

const [always, summer] = KARIM_HOTEL.roomTypes[0]!.rates as [
  (typeof KARIM_HOTEL.roomTypes)[0]['rates'][number],
  (typeof KARIM_HOTEL.roomTypes)[0]['rates'][number],
]

describe('the rate lines of hotels and vehicles (spec M3-04 AC-6, M3-05 AC-6)', () => {
  it('writes when a rate is valid, its season and, when asked, its cost', () => {
    expect(rateValidity(always)).toBe('Always')
    expect(rateValidity(summer)).toBe('June 1st, 2026 to August 31st, 2026')
    expect(rateLine(always, true)).toBe('Always · cost PKR 7,000')
    expect(rateLine(summer, false)).toBe('June 1st, 2026 to August 31st, 2026 · Summer peak')
    expect(rateLine(PRADO.rates[1]!, true)).toBe('June 1st, 2027 to August 31st, 2027 · Summer peak · cost PKR 17,000')
  })
})

describe('the shared rate dialog form (spec M3-04 AC-8, M3-05 AC-7)', () => {
  it('asks a price per night or per day, and both dates or neither', () => {
    expect(errorsOf(rateSchema('night').safeParse({ ...rateDefaults(), validFrom: '2026-06-01' }))).toEqual({
      price: 'Enter the price per night',
      validTo: 'Pick both dates, or neither',
    })
    expect(errorsOf(rateSchema('day').safeParse(rateDefaults()))).toEqual({ price: 'Enter the price per day' })
    expect(
      errorsOf(
        rateSchema('day').safeParse({ ...rateDefaults(), price: '1', validFrom: '2026-06-02', validTo: '2026-06-01' }),
      ),
    ).toEqual({ validTo: 'Pick a To date on or after the From date' })
  })

  it('sends the rate with null dates and label, and the cost price only for the super admin', () => {
    const values = rateSchema('day').parse({ ...rateDefaults(), price: '13000', costPrice: '10000' })

    expect(rateBody(values, true)).toEqual({
      price: 13000,
      costPrice: 10000,
      validFrom: null,
      validTo: null,
      seasonLabel: null,
    })
    expect(rateBody(values, false)).toEqual({ price: 13000, validFrom: null, validTo: null, seasonLabel: null })
  })

  it('names the price as the API does', () => {
    const body = { price: 18000, validFrom: null, validTo: null, seasonLabel: null }

    expect(pricedAs('pricePerDay', body)).toEqual({
      pricePerDay: 18000,
      validFrom: null,
      validTo: null,
      seasonLabel: null,
    })
    expect(pricedAs('pricePerNight', { ...body, costPrice: 1 })).toEqual({
      pricePerNight: 18000,
      costPrice: 1,
      validFrom: null,
      validTo: null,
      seasonLabel: null,
    })
  })

  it('starts an edit from the saved rate', () => {
    expect(rateDefaults({ ...PRADO.rates[1]!, price: PRADO.rates[1]!.pricePerDay })).toEqual({
      price: '22000',
      costPrice: '17000',
      validFrom: '2027-06-01',
      validTo: '2027-08-31',
      seasonLabel: 'Summer peak',
    })
  })
})
