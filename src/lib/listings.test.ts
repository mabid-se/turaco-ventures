import { describe, expect, it } from 'vitest'

import { hotels, vehicles } from '@/test/handlers/listings'

import { hotelDestinationChips, vehicleTypeChips } from './listings'

describe('hotelDestinationChips (spec M1-05 AC-2)', () => {
  it('starts with All and lists each destination with hotels by count, then by name', () => {
    expect(hotelDestinationChips(hotels)).toEqual([
      { value: null, name: 'All', count: 5 },
      { value: 'hunza-valley', name: 'Hunza Valley', count: 2 },
      { value: 'naran-kaghan-valley', name: 'Naran & Kaghan Valley', count: 2 },
      { value: 'swat-valley', name: 'Swat Valley', count: 1 },
    ])
  })

  it('has only All for an empty list', () => {
    expect(hotelDestinationChips([])).toEqual([{ value: null, name: 'All', count: 0 }])
  })
})

describe('vehicleTypeChips (spec M1-05 AC-4, Decision Q3)', () => {
  it('lists the types that have vehicles in the order car, jeep, van, coaster, bus, with the chip names', () => {
    expect(vehicleTypeChips(vehicles)).toEqual([
      { value: null, name: 'All', count: 6 },
      { value: 'car', name: 'Cars', count: 1 },
      { value: 'jeep', name: '4x4', count: 1 },
      { value: 'van', name: 'Hiace', count: 1 },
      { value: 'coaster', name: 'Coaster', count: 2 },
      { value: 'bus', name: 'Bus', count: 1 },
    ])
  })

  it('leaves out a type without vehicles', () => {
    const noBus = vehicles.filter((vehicle) => vehicle.type !== 'bus')
    expect(vehicleTypeChips(noBus).map((chip) => chip.name)).toEqual(['All', 'Cars', '4x4', 'Hiace', 'Coaster'])
  })
})
