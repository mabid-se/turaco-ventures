import { describe, expect, it } from 'vitest'

import { leadDetail } from '@/test/handlers/lead-detail'
import { draftQuotation, savedPlan } from '@/test/handlers/quotations'

import { EMPTY_PLAN } from './quotation-plan'
import {
  builderFromLead,
  builderFromQuotation,
  type BuilderInput,
  changesOf,
  isPriceChange,
  newService,
  pricedServices,
  quotationBodyOf,
  serviceStartOf,
} from './quotation-builder'
import { detailsSummary, discountSummary, servicesSummary } from './quotation-steps'

const hotel = (overrides: Partial<ReturnType<typeof newService>> = {}) => ({
  ...newService('hotel'),
  hotelId: 'h-1',
  roomTypeId: 'rt-1',
  ...overrides,
})

const values = (overrides: Partial<BuilderInput> = {}): BuilderInput => ({
  type: 'custom',
  travelStartDate: '',
  validUntil: '',
  discount: '',
  notes: '',
  services: [],
  ...EMPTY_PLAN,
  ...overrides,
})

describe('builderFromLead (spec M4-03 AC-2, Q4 A)', () => {
  it('fills the type, start date, the trip, each chosen hotel and vehicle, with nights and days from the lead', () => {
    const input = builderFromLead(leadDetail())

    expect(input).toMatchObject({
      type: 'trip',
      travelStartDate: '2026-12-04',
      validUntil: '',
      discount: '',
      notes: '',
    })
    expect(input.services).toEqual([
      expect.objectContaining({
        kind: 'trip',
        tripId: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d',
        departureId: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6f',
        adults: '2',
        children: '1',
      }),
      expect.objectContaining({
        kind: 'hotel',
        hotelId: '4d5e6f7a-8b9c-4d0e-9f1a-3b4c5d6e7f80',
        roomTypeId: '5e6f7a8b-9c0d-4e1f-8a2b-4c5d6e7f8a90',
        rooms: '2',
        nights: '4',
      }),
      expect.objectContaining({
        kind: 'vehicle',
        vehicleId: '7a8b9c0d-1e2f-4a3b-8c4d-6e7f8a9b0c12',
        vehicles: '1',
        days: '5',
      }),
    ])
  })

  it('turns a general request into Custom and leaves out a hotel the lead let us choose', () => {
    const lead = leadDetail({
      requestType: 'general',
      trip: null,
      departure: null,
      travelStartDate: null,
      items: [{ ...leadDetail().items[0]!, hotel: null, roomType: null }],
    })

    expect(builderFromLead(lead)).toMatchObject({ type: 'custom', travelStartDate: '', services: [] })
  })

  it('leaves a departure that has passed empty (Assumptions)', () => {
    const lead = leadDetail({ departure: { id: 'd-old', startDate: '2026-12-04' } })

    expect(builderFromLead(lead, '2026-12-08').services[0]).toMatchObject({ departureId: '' })
    expect(builderFromLead(lead, '2026-12-04').services[0]).toMatchObject({ departureId: 'd-old' })
  })

  it('uses 1 night and 1 day when the lead has no days', () => {
    expect(serviceStartOf(leadDetail({ days: null }))).toMatchObject({ nights: '1', days: '1' })
    expect(serviceStartOf(leadDetail({ days: 1 }))).toMatchObject({ nights: '1', days: '1' })
  })
})

describe('builderFromQuotation (spec M4-03 AC-10)', () => {
  it('fills the details and one service per saved line with choices, the children line left out', () => {
    const input = builderFromQuotation(draftQuotation())

    expect(input).toMatchObject({
      type: 'trip',
      travelStartDate: '2027-05-06',
      validUntil: '2026-12-15',
      discount: '0',
    })
    expect(input.services.map((service) => service.kind)).toEqual(['trip', 'hotel', 'vehicle'])
    expect(input.services[0]).toMatchObject({ adults: '2', children: '1', childUnitPrice: '30000', unitPrice: '' })
    expect(input.services[1]).toMatchObject({ roomTypeId: 'rt-deluxe', rooms: '2', nights: '4', unitPrice: '6500' })
    expect(input.services[1]!.label).toBe('Karim Hotel Skardu - Deluxe double')
  })
})

describe('pricedServices and quotationBodyOf (spec M4-03 AC-5, AC-6, Q3 A)', () => {
  it('sends finished services only, with a price only when one was typed', () => {
    const services = [
      hotel({ rooms: '2', nights: '4' }),
      { ...newService('vehicle'), vehicles: '1', days: '5' },
      { ...newService('vehicle'), vehicleId: 'v-1', days: '5', unitPrice: '7,500' },
      { ...newService('extra'), description: 'Guide', quantity: '1', unitPrice: '5000' },
    ]

    const priced = pricedServices(services)

    expect(priced.indexes).toEqual([0, 2, 3])
    expect(priced.items).toEqual([
      { kind: 'hotel', roomTypeId: 'rt-1', rooms: 2, nights: 4 },
      { kind: 'vehicle', vehicleId: 'v-1', vehicles: 1, days: 5, unitPrice: 7500 },
      { kind: 'extra', description: 'Guide', quantity: 1, unitPrice: 5000 },
    ])
  })

  it('leaves out an extra without a price and a trip without a trip', () => {
    const services = [newService('extra'), { ...newService('extra'), description: 'Guide' }, newService('trip')]

    expect(pricedServices(services).items).toEqual([])
  })

  it('sends a trip with its departure and child price when set', () => {
    const trip = { ...newService('trip'), tripId: 't-1', departureId: 'd-1', adults: '2', children: '2' }

    expect(pricedServices([{ ...trip, childUnitPrice: '30000' }]).items).toEqual([
      { kind: 'trip', tripId: 't-1', departureId: 'd-1', adults: 2, children: 2, childUnitPrice: 30000 },
    ])
  })

  it('builds the create body, leaving out an empty start date, validity and notes', () => {
    const body = quotationBodyOf(values({ discount: '6,000', services: [hotel()] }), 'lead-1')

    expect(body).toEqual({
      leadId: 'lead-1',
      type: 'custom',
      discount: 6000,
      items: [{ kind: 'hotel', roomTypeId: 'rt-1', rooms: 1, nights: 1 }],
    })
  })

  it('sends the dates and trimmed notes when given', () => {
    const body = quotationBodyOf(
      values({ travelStartDate: '2026-12-04', validUntil: '2026-12-15', notes: '  Heater in the room  ' }),
      'lead-1',
    )

    expect(body).toMatchObject({ travelStartDate: '2026-12-04', validUntil: '2026-12-15', notes: 'Heater in the room' })
  })
})

describe('changesOf (spec M4-03 AC-10)', () => {
  const initial = builderFromQuotation(draftQuotation())

  it('sends only the changed details, without the services', () => {
    expect(changesOf({ ...initial, discount: '5000', notes: 'New note' }, initial)).toEqual({
      discount: 5000,
      notes: 'New note',
    })
  })

  it('sends every service when one changed, and null for a cleared start date', () => {
    const services = initial.services.map((service, index) => (index === 1 ? { ...service, nights: '3' } : service))

    const changes = changesOf({ ...initial, travelStartDate: '', services }, initial)

    expect(changes.travelStartDate).toBeNull()
    expect(changes.items).toHaveLength(3)
    expect(changes.items![1]).toEqual({ kind: 'hotel', roomTypeId: 'rt-deluxe', rooms: 2, nights: 3, unitPrice: 6500 })
  })

  it('sends nothing when nothing changed', () => {
    expect(changesOf(initial, initial)).toEqual({})
  })
})

describe('step summaries (spec M4-03 AC-3)', () => {
  it('reads the type and the start date, the services and their subtotal, and the discount', () => {
    expect(detailsSummary(values({ type: 'trip', travelStartDate: '2026-12-04' }))).toBe('Trip · December 4th, 2026')
    expect(detailsSummary(values({ type: 'hotel' }))).toBe('Hotel')
    expect(servicesSummary(3, 200500)).toBe('3 services · PKR 200,500')
    expect(servicesSummary(1, null)).toBe('1 service')
    expect(discountSummary('')).toBe('Discount PKR 0')
    expect(discountSummary('6000')).toBe('Discount PKR 6,000')
  })
})

describe('the plan in the form and the request bodies (spec M9-10 AC-1, AC-5, Q4 A)', () => {
  const initial = builderFromQuotation(draftQuotation(savedPlan))

  it("starts a new quotation with the lead's people and no plan (Q3 A, Q4 A)", () => {
    expect(builderFromLead(leadDetail())).toMatchObject({
      ...EMPTY_PLAN,
      adults: '2',
      children: '1',
    })
  })

  it('sends no plan field when the plan is empty', () => {
    expect(Object.keys(quotationBodyOf(values({ title: '  ', included: ['', ' '] }), 'lead-1'))).toEqual([
      'leadId',
      'type',
      'discount',
      'items',
    ])
  })

  it('sends the whole plan of a new quotation, trimmed, included lines first and empty lines dropped', () => {
    const day = { title: ' Drive ', details: ' By road.\n- Tea ', meals: ['dinner' as const], overnightPlace: ' ' }
    const body = quotationBodyOf(
      values({
        ...{ title: ' Family trip ', departureCity: 'Lahore', adults: '10', children: '2', startsNightBefore: true },
        days: [{ ...day, travelTime: 'About 7 hours' }],
        included: ['Guide', ''],
        excluded: ['Lunch'],
      }),
      'lead-1',
    )

    expect(body).toMatchObject({
      ...{ title: 'Family trip', departureCity: 'Lahore', adults: 10, children: 2, startsNightBefore: true },
      days: [
        {
          title: 'Drive',
          details: 'By road.\n- Tea',
          meals: ['dinner'],
          overnightPlace: null,
          travelTime: 'About 7 hours',
        },
      ],
      inclusions: [
        { kind: 'included', text: 'Guide' },
        { kind: 'excluded', text: 'Lunch' },
      ],
    })
  })

  it('reads a saved plan back as it was written', () => {
    expect(initial).toMatchObject({
      ...{ title: savedPlan.title, departureCity: 'Islamabad', adults: '2', children: '1', startsNightBefore: false },
      included: ['Private Toyota Hiace with driver', '2 nights in Naran'],
      excluded: ['Lunch and snacks'],
    })
    expect(initial.days[1]).toEqual({
      title: 'Naran to Shogran',
      details: '',
      meals: [],
      overnightPlace: '',
      travelTime: '',
    })
  })

  it('sends only the plan fields that changed, and clears an emptied field or list', () => {
    expect(changesOf({ ...initial, title: 'New title' }, initial)).toEqual({ title: 'New title' })
    expect(changesOf({ ...initial, startsNightBefore: true }, initial)).toEqual({ startsNightBefore: true })
    expect(
      changesOf(
        { ...initial, title: '', departureCity: '', adults: '', children: '', days: [], included: [], excluded: [] },
        initial,
      ),
    ).toEqual({ title: null, departureCity: null, adults: null, children: null, days: [], inclusions: [] })
  })

  it('knows when only the plan changed, so no price is looked up (AC-6)', () => {
    expect(isPriceChange({ ...initial, title: 'New', days: [], adults: '9' }, initial)).toBe(false)
    expect(isPriceChange({ ...initial, discount: '5' }, initial)).toBe(true)
  })
})
