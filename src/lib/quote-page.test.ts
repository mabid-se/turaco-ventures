import { describe, expect, it } from 'vitest'

import { hotels, vehicles } from '@/test/handlers/listings'
import { hunzaListTrip, naranDepartures, naranListTrip, quoteOptions } from '@/test/handlers/quote'

import {
  addOnHotelOptions,
  departureOptions,
  destinationOptions,
  hotelOptions,
  keptDateNote,
  matchDeparture,
  readQuotePrefill,
  tripChoice,
  tripOptions,
  vehicleOptions,
} from './quote-page'

const prefill = (query: string) => readQuotePrefill(new URLSearchParams(query), quoteOptions)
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

  it('matches a date to an open departure only', () => {
    expect(matchDeparture(naranDepartures, '2026-10-29')).toBe(naranDepartures[0]!.id)
    expect(matchDeparture(naranDepartures, '2026-11-05')).toBeNull()
    expect(matchDeparture(naranDepartures, '2026-11-19')).toBeNull()
    expect(matchDeparture(naranDepartures, '2026-12-01')).toBeNull()
  })
})

describe('keptDateNote (spec M1-06 AC-4)', () => {
  it('explains a link date with no open departure, kept as the start date', () => {
    expect(keptDateNote('2026-11-05', naranDepartures, '2026-10-20')).toBe(
      'We could not find a departure on November 5th, 2026. We kept it as your start date and will confirm the dates with you.',
    )
  })

  it('says nothing for a matching, past or missing date', () => {
    expect(keptDateNote('2026-10-29', naranDepartures, '2026-10-20')).toBeNull()
    expect(keptDateNote('2026-10-19', naranDepartures, '2026-10-20')).toBeNull()
    expect(keptDateNote(null, naranDepartures, '2026-10-20')).toBeNull()
  })
})

describe('readQuotePrefill (spec M1-06 AC-2)', () => {
  it('treats a missing or unknown need as a trip', () => {
    expect(prefill('').values).toEqual({ need: 'trip' })
    expect(prefill('need=boat').values).toEqual({ need: 'trip' })
  })

  it('reads need, destination and category', () => {
    expect(prefill('need=trip&category=custom&destination=hunza-valley').values).toEqual({
      need: 'trip',
      destination: 'hunza-valley',
      category: 'custom',
    })
    expect(prefill('need=hotel&destination=skardu').values).toEqual({ need: 'hotel', destination: 'skardu' })
  })

  it('fills the destination, days and city from the trip, and keeps the departure date for later', () => {
    const result = prefill('need=trip&trip=naran-kaghan-babusar&departure=2026-10-29')

    expect(result.values).toEqual({
      need: 'trip',
      trip: 'naran-kaghan-babusar',
      destination: 'naran-kaghan-valley',
      tripDays: '3',
      startCity: 'Lahore',
      tripOtherCity: '',
    })
    expect(result.departureDate).toBe('2026-10-29')
  })

  it("keeps the link's destination over the trip's", () => {
    expect(prefill('trip=naran-kaghan-babusar&destination=swat-valley').values.destination).toBe('swat-valley')
  })

  it('chooses a hotel or vehicle by id, for its request or as a trip add-on', () => {
    const apricot = hotels[0]!
    const corolla = vehicles.find((vehicle) => vehicle.type === 'car')!

    expect(prefill(`need=hotel&hotel=${apricot.id}`).values).toEqual({
      need: 'hotel',
      hotel: apricot.id,
      destination: 'hunza-valley',
    })
    expect(prefill(`need=transport&vehicle=${corolla.id}`).values).toEqual({ need: 'transport', vehicle: corolla.id })
    expect(prefill(`hotel=${apricot.id}&vehicle=${corolla.id}`).values).toEqual({
      need: 'trip',
      addHotel: apricot.id,
      addVehicle: corolla.id,
    })
  })

  it('ignores values that match nothing', () => {
    const result = prefill(
      'destination=atlantis&trip=moon&category=pirates&hotel=nope&vehicle=nope&departure=2026-10-29',
    )

    expect(result.values).toEqual({ need: 'trip' })
    expect(result.departureDate).toBeNull()
    expect(prefill('trip=naran-kaghan-babusar&departure=soon').departureDate).toBeNull()
  })
})
