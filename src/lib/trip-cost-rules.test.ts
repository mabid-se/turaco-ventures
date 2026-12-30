import { describe, expect, it } from 'vitest'

import { SUMMER_2027 } from '@/test/handlers/trip-costs'

import { companiesSchema, versionSchema } from './trip-cost-rules'
import { inputFromVersion, newCostLine, type VersionInput } from './trip-costs'

const saved = inputFromVersion(SUMMER_2027)
const issuesOf = (changes: Partial<VersionInput>) => {
  const result = versionSchema.safeParse({ ...saved, ...changes })
  return Object.fromEntries((result.error?.issues ?? []).map(({ path, message }) => [path.join('.'), message]))
}
const line = (changes: Partial<VersionInput['lines'][number]>) => ({ ...newCostLine('fixed', 'Tax'), ...changes })
const city = (changes: Partial<VersionInput['cities'][number]>) => ({ ...saved.cities[0]!, ...changes })

describe('a version (spec M9-01 Form rules)', () => {
  it('takes the saved version', () => {
    expect(issuesOf({})).toEqual({})
  })

  it.each([
    ['days', '0', 'Type 1 to 30'],
    ['days', '31', 'Type 1 to 30'],
    ['payingGuests', '', 'Type 1 to 1,000'],
    ['payingGuests', '1,001', 'Type 1 to 1,000'],
    ['vehicles', '0', 'Type 1 to 1,000'],
    ['kmPerLitre', '4.5', 'Type 1 to 1,000'],
    ['staff', '-1', 'Type 0 to 1,000'],
    ['petrolPrice', '26.5', 'Type whole rupees'],
    ['name', ' ', 'Type a name'],
    ['name', 'a'.repeat(101), 'Use 100 characters or fewer'],
  ] as const)('refuses %s "%s"', (field, value, message) => {
    expect(issuesOf({ [field]: value })).toEqual({ [field]: message })
  })

  it('takes 0 staff and a free litre', () => {
    expect(issuesOf({ staff: '0', petrolPrice: '0' })).toEqual({})
  })

  it('checks only the fields of a line’s type', () => {
    expect(issuesOf({ lines: [line({ price: '' })] })).toEqual({ 'lines.0.price': 'Type whole rupees, 0 or more' })
    expect(issuesOf({ lines: [line({ label: '', price: '0' })] })).toEqual({ 'lines.0.label': 'Type a name' })
    expect(issuesOf({ lines: [line({ type: 'fuel' })] })).toEqual({ 'lines.0.km': 'Type 0 to 100,000' })
    expect(issuesOf({ lines: [line({ type: 'per_person_night', price: '1', nights: '31' })] })).toEqual({
      'lines.0.nights': 'Type 0 to 30',
    })
    expect(issuesOf({ lines: [line({ type: 'per_unit', price: '1' })] })).toEqual({
      'lines.0.quantity': 'Type 0 to 1,000',
    })
    expect(issuesOf({ lines: [line({ price: '10,000,001' })] })).toEqual({
      'lines.0.price': 'Type PKR 10,000,000 or less',
    })
  })

  it('takes a city without a selling price, but not a price of 0, and each city once', () => {
    expect(issuesOf({ cities: [city({ sellingPrice: '' })] })).toEqual({})
    expect(issuesOf({ cities: [city({ sellingPrice: '0' })] })).toEqual({ 'cities.0.sellingPrice': 'Type 1 or more' })
    expect(issuesOf({ cities: [city({}), city({ city: ' islamabad ' })] })).toEqual({
      'cities.1.city': 'List each city once',
    })
    expect(issuesOf({ cities: [city({ city: '', extraKm: '' })] })).toEqual({
      'cities.0.city': 'Type a city',
      'cities.0.extraKm': 'Type 0 to 100,000',
    })
  })
})

describe("other companies' prices (spec M9-01 AC-9, Form rules)", () => {
  it('needs a name and a price of 1 or more; the rest is optional, and the list may be empty', () => {
    const company = { name: 'Blue Sky', price: '17,000', city: '', note: '' }

    expect(companiesSchema.safeParse({ companies: [] }).success).toBe(true)
    expect(companiesSchema.safeParse({ companies: [company] }).success).toBe(true)
    const result = companiesSchema.safeParse({ companies: [{ ...company, name: '', price: '0' }] })
    expect(result.error?.issues.map(({ message }) => message)).toEqual(['Type a name', 'Type 1 or more'])
  })
})
