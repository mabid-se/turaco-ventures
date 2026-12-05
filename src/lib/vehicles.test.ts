import { describe, expect, it } from 'vitest'

import { parseContentList } from '@/lib/content-list'
import { PRADO } from '@/test/handlers/admin-vehicles'

import {
  createVehicleBody,
  lowestDayRate,
  ratesSummary,
  seatsText,
  VEHICLE_CHIPS,
  vehicleChanges,
  vehicleCountLine,
  vehicleDefaults,
  vehicleDetailsLine,
  vehicleGlanceLine,
  vehicleHeaderLine,
  vehicleReadyChecks,
  vehicleSchema,
  vehicleWebsitePrice,
} from './vehicles'

const errorsOf = (result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((result.error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message]))

describe('the transport list (spec M3-05 AC-1, AC-2)', () => {
  it('counts vehicles and their seats', () => {
    expect(vehicleCountLine(6)).toBe('6 vehicles')
    expect(vehicleCountLine(1)).toBe('1 vehicle')
    expect(seatsText(6)).toBe('6 passengers')
    expect(seatsText(1)).toBe('1 passenger')
  })

  it('keeps the five types and four statuses from the URL, and drops anything else', () => {
    const state = parseContentList(
      new URLSearchParams('type=jeep&type=boat&typeMode=exclude&status=draft&status=sold'),
      VEHICLE_CHIPS,
    )

    expect(state.chips.type).toEqual({ values: ['jeep'], mode: 'exclude' })
    expect(state.chips.status).toEqual({ values: ['draft'], mode: 'include' })
  })
})

describe('the vehicle page lines (spec M3-05 AC-6, AC-8)', () => {
  it('takes the lowest day rate, or null with none', () => {
    expect(lowestDayRate(PRADO)).toBe(18000)
    expect(lowestDayRate({ ...PRADO, rates: [] })).toBeNull()
  })

  it('writes the header, Details, glance and rates lines', () => {
    expect(vehicleHeaderLine(PRADO)).toBe('4x4 jeep · 6 passengers · vendor TVN-003')
    expect(vehicleHeaderLine({ ...PRADO, vendor: null })).toBe('4x4 jeep · 6 passengers')
    expect(vehicleDetailsLine(PRADO)).toBe('4x4 jeep · 6 passengers · vendor TVN-003 · Published')
    expect(vehicleGlanceLine(PRADO)).toBe('Published · from PKR 18,000 a day · 6 passengers')
    expect(ratesSummary(PRADO)).toBe('2 day rates · from PKR 18,000 a day')
    expect(ratesSummary({ ...PRADO, rates: [] })).toBe('No day rate yet')
  })

  it('shows the website price, or "Ask for price" when hidden or without a rate', () => {
    expect(vehicleWebsitePrice(PRADO)).toBe('From PKR 18,000 a day')
    expect(vehicleWebsitePrice({ ...PRADO, isPricePublic: false })).toBe('Ask for price')
    expect(vehicleWebsitePrice({ ...PRADO, rates: [] })).toBe('Ask for price')
  })

  it('lists what the website still needs', () => {
    expect(vehicleReadyChecks(PRADO)).toEqual([
      { label: 'Description and features', done: true },
      { label: 'A cover photo', done: true },
      { label: 'A day rate', done: true },
      { label: 'Captions on every photo (2 of 3)', done: false },
    ])
    expect(vehicleReadyChecks({ ...PRADO, features: [], images: [], rates: [] }).map((check) => check.done)).toEqual([
      false,
      false,
      false,
      true,
    ])
  })
})

describe('the vehicle Details form (spec M3-05 AC-3, AC-4)', () => {
  it('asks for the name, type, seats and description with the mockup words', () => {
    expect(errorsOf(vehicleSchema.safeParse({ ...vehicleDefaults(), capacity: '0' }))).toEqual({
      name: "Enter the vehicle's name",
      type: 'Pick the vehicle type',
      capacity: 'Enter 1 to 60 seats',
      description: 'Enter the description',
    })
  })

  it('adds a vehicle without a vendor, dropping empty feature lines', () => {
    const values = vehicleSchema.parse({
      ...vehicleDefaults(),
      name: 'Honda Civic',
      type: 'car',
      capacity: '4',
      description: 'A car for four.',
      features: ['Air conditioning', ''],
    })

    expect(createVehicleBody(values)).toEqual({
      name: 'Honda Civic',
      type: 'car',
      capacity: 4,
      description: 'A car for four.',
      features: ['Air conditioning'],
      isPublished: false,
      isPricePublic: false,
    })
  })

  it('sends only the changed fields, a cleared vendor as null', () => {
    const saved = vehicleSchema.parse(vehicleDefaults(PRADO))

    expect(vehicleChanges(saved, saved)).toEqual({})
    expect(vehicleChanges(saved, { ...saved, vendorId: '', capacity: 7 })).toEqual({ vendorId: null, capacity: 7 })
  })
})
