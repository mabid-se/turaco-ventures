import { describe, expect, it } from 'vitest'

import { hotels, vehicles } from '@/test/handlers/listings'
import { hunzaListTrip, naranDepartures, naranListTrip, quoteOptions } from '@/test/handlers/quote'

import {
  addOnHotelOptions,
  departureOptions,
  destinationOptions,
  hotelOptions,
  tripChoice,
  tripOptions,
  vehicleOptions,
} from './quote-page'

const labels = (options: readonly { label: string }[]) => options.map((option) => option.label)

describe('the quote form lists (spec M1-06 AC-3, AC-5)', () => {
  it('lists destinations by name, then Somewhere else', () => {
    expect(labels(destinationOptions(quoteOptions.destinations))).toEqual([
      'Choose a destination',
      'Hunza Valley',
      'Naran & Kaghan Valley',
      'Skardu',
      'Swat Valley',
      'Somewhere else, or not sure yet',
    ])
    expect(labels(destinationOptions(null))).toEqual(['Choose a destination', 'Somewhere else, or not sure yet'])
  })

  it('lists trips with their days', () => {
    expect(labels(tripOptions([naranListTrip, { ...hunzaListTrip, durationDays: 1 }]))).toEqual([
      'No specific trip',
      'Naran, Kaghan & Babusar Top (3 days)',
      'Hunza & Attabad Lake (1 day)',
    ])
  })

  it('groups the add-on hotels by destination, after Let us choose', () => {
    const options = addOnHotelOptions(hotels)

    expect(options[0]).toEqual({ value: '', label: 'Let us choose' })
    expect(options.slice(1).map((group) => ('options' in group ? group.label : ''))).toEqual([
      'Hunza Valley',
      'Naran & Kaghan Valley',
      'Swat Valley',
    ])
  })

  it('offers Let us choose a hotel, then the hotels of the chosen destination only', () => {
    expect(labels(hotelOptions(hotels, 'hunza-valley'))).toEqual([
      'Let us choose a hotel',
      'Apricot Garden Hotel',
      'Attabad Lakeside Huts',
    ])
    expect(labels(hotelOptions(hotels, 'skardu'))).toEqual(['Let us choose a hotel'])
    expect(labels(hotelOptions(hotels, 'other'))).toEqual(['Let us choose a hotel'])
    expect(labels(hotelOptions(null, 'hunza-valley'))).toEqual(['Let us choose a hotel'])
  })

  it('names vehicles with their type and capacity', () => {
    expect(labels(vehicleOptions(vehicles, 'Choose a vehicle')).slice(0, 2)).toEqual([
      'Choose a vehicle',
      'Luxury bus, 45 seats (Bus, up to 45)',
    ])
    expect(labels(vehicleOptions(vehicles, 'Choose a vehicle'))).toContain('Toyota Hiace Grand Cabin (Hiace, up to 12)')
  })
})

describe('tripChoice (spec M1-06 AC-3)', () => {
  it('fills the destination, the days and the trip start city', () => {
    expect(tripChoice(naranListTrip, quoteOptions.destinations)).toEqual({
      destination: 'naran-kaghan-valley',
      tripDays: '3',
      startCity: 'Lahore',
      tripOtherCity: '',
    })
  })

  it('types a start city that is not listed under Other city', () => {
    expect(tripChoice(hunzaListTrip, quoteOptions.destinations)).toMatchObject({
      startCity: 'other',
      tripOtherCity: 'Gilgit',
    })
  })

  it('fills the first of several departure cities (spec M1-08 AC-7)', () => {
    expect(tripChoice({ ...naranListTrip, departureCities: ['Lahore', 'Islamabad'] }, null)).toMatchObject({
      startCity: 'Lahore',
      tripOtherCity: '',
    })
  })

  it('leaves the destination out when it is not in the list', () => {
    expect(tripChoice(naranListTrip, null)).not.toHaveProperty('destination')
  })
})

describe('departures (spec M1-06 AC-4, Decision Q3)', () => {
  it('lists scheduled departures with free seats with their weekday, then Other dates', () => {
    expect(departureOptions(naranDepartures)).toEqual([
      { value: '', label: 'Choose a date' },
      { value: naranDepartures[0]!.id, label: 'October 29th, 2026 (Thursday)' },
      { value: naranDepartures[2]!.id, label: 'November 12th, 2026 (Thursday)' },
      { value: 'private', label: 'Other dates (private trip)' },
    ])
  })
})
