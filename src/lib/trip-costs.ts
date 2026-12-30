import type { components } from '@/lib/api/generated/schema'
import { wholeOf } from '@/lib/quotation-plan'

/*
  Trip costs (spec M9-01, mockup m9-01): the form's values, the request bodies, and the API's answers matched to the
  form's lines. Every total, cost, profit and average comes from the API; nothing here adds up or multiplies.
*/

type Schemas = components['schemas']
export type TripCosts = Schemas['TripCostListDto']
export type TripCost = Schemas['TripCostDto']
export type TripCostPreview = Schemas['TripCostPreviewDto']
export type CostBody = Schemas['CreateTripCostDto']
export type CostChanges = Schemas['UpdateTripCostDto']
export type CostLineType = Schemas['TripCostLineType']
/** A city's figures; a saved version's cities also have the id that "Use this price" needs. */
export type CityFigures = Schemas['TripCostCityResultDto'] & { id?: string }
export type CompanyPrice = Schemas['CompanyPriceDto']

export const MAX_COST_LINES = 40
export const MAX_COST_CITIES = 10
export const MAX_COMPANIES = 30

/** Each type's name, its calculation in words, its price label and its count field ("Add line", mockup m9-01). */
export const LINE_TYPES: Record<
  CostLineType,
  { name: string; how: string; price?: string; count?: { field: 'km' | 'nights' | 'quantity'; label: string } }
> = {
  per_day: { name: 'Vehicle, by the day', how: 'Price a day x vehicles x days', price: 'Price a day' },
  fuel: {
    name: 'Fuel',
    how: 'Total km / km a litre x petrol price x vehicles',
    count: { field: 'km', label: 'Total km' },
  },
  fixed: { name: 'One fixed amount', how: 'The amount, once', price: 'Amount' },
  per_person_day: { name: 'Per person, by the day', how: 'Price x people x days', price: 'Price a day' },
  per_person_night: {
    name: 'Per person, by the night',
    how: 'Price x people x nights',
    price: 'Price a night',
    count: { field: 'nights', label: 'Nights' },
  },
  per_unit: {
    name: 'Price x number',
    how: 'For example 5 jeeps',
    price: 'Price each',
    count: { field: 'quantity', label: 'Number' },
  },
  per_person: { name: 'Per person, once', how: 'Price x people', price: 'Price a person' },
}

export const COST_LINE_TYPES = Object.keys(LINE_TYPES) as CostLineType[]

/** The lines that count people, so they can count the paying guests only. */
export const isPersonLine = (type: CostLineType) => type.startsWith('per_person')

/** `key` matches a line to its total while lines move; it is never sent. */
export type LineInput = {
  key: string
  type: CostLineType
  label: string
  price: string
  km: string
  nights: string
  quantity: string
  payingGuestsOnly: boolean
}
export type CityInput = { city: string; extraKm: string; extraAmount: string; sellingPrice: string }
export type VersionInput = {
  name: string
  days: string
  payingGuests: string
  staff: string
  vehicles: string
  kmPerLitre: string
  petrolPrice: string
  lines: LineInput[]
  cities: CityInput[]
}

let lastKey = 0

export const newCostLine = (type: CostLineType, label = ''): LineInput => ({
  key: `line-${++lastKey}`,
  type,
  label,
  ...{ price: '', km: '', nights: '', quantity: '', payingGuestsOnly: false },
})

export const newCostCity = (city = ''): CityInput => ({ city, extraKm: '0', extraAmount: '0', sellingPrice: '' })

/** A new version (AC-3, New version): the owner's Excel lines without prices, and the trip's days and cities. */
export const newVersionInput = (tripDays: number, cities: readonly string[]): VersionInput => ({
  ...{ name: '', days: String(tripDays), payingGuests: '', staff: '0', vehicles: '1', kmPerLitre: '', petrolPrice: '' },
  lines: [
    newCostLine('per_day', 'Booking'),
    newCostLine('fuel', 'Fuel'),
    newCostLine('fixed', 'Tax and tolls'),
    newCostLine('per_person_day', 'Food'),
    newCostLine('per_person_night', 'Hotel'),
    newCostLine('per_unit', 'Jeeps'),
    newCostLine('per_person', 'BBQ and bonfire'),
  ],
  cities: cities.slice(0, MAX_COST_CITIES).map(newCostCity),
})

/** A saved number as the form shows it: 22000 is "22,000". */
export const typed = (value: number | null) => (value === null ? '' : value.toLocaleString('en-US'))

export const inputFromVersion = (version: TripCost): VersionInput => ({
  name: version.name,
  days: typed(version.days),
  payingGuests: typed(version.payingGuests),
  staff: typed(version.staff),
  vehicles: typed(version.vehicles),
  kmPerLitre: typed(version.kmPerLitre),
  petrolPrice: typed(version.petrolPrice),
  lines: version.lines.map(({ type, label, price, km, nights, quantity, payingGuestsOnly }) => ({
    ...newCostLine(type, label),
    ...{ price: typed(price), km: typed(km), nights: typed(nights), quantity: typed(quantity), payingGuestsOnly },
  })),
  cities: version.cities.map(({ city, extraKm, extraAmount, sellingPrice }) => ({
    ...{ city, extraKm: typed(extraKm), extraAmount: typed(extraAmount), sellingPrice: typed(sellingPrice) },
  })),
})

/** The rules have checked the value before it is sent. */
const numberOf = (value: string) => wholeOf(value) ?? 0

function lineBodyOf({ type, label, payingGuestsOnly, ...values }: LineInput): CostBody['lines'][number] {
  const { price, count } = LINE_TYPES[type]
  return {
    type,
    label: label.trim(),
    ...(price && { price: numberOf(values.price) }),
    ...(count && { [count.field]: numberOf(values[count.field]) }),
    payingGuestsOnly,
  }
}

/** The whole version (AC-4, AC-6), for a preview or "Save version". */
export const costBodyOf = (values: VersionInput): CostBody => ({
  name: values.name.trim(),
  days: numberOf(values.days),
  payingGuests: numberOf(values.payingGuests),
  staff: numberOf(values.staff),
  vehicles: numberOf(values.vehicles),
  kmPerLitre: numberOf(values.kmPerLitre),
  petrolPrice: numberOf(values.petrolPrice),
  lines: values.lines.map(lineBodyOf),
  cities: values.cities.map(({ city, extraKm, extraAmount, sellingPrice }) => ({
    city: city.trim(),
    extraKm: numberOf(extraKm),
    extraAmount: numberOf(extraAmount),
    sellingPrice: wholeOf(sellingPrice) ?? null,
  })),
})

const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Only what changed (API contract); the lines and the cities each go whole. */
export function costChangesOf(values: VersionInput, initial: VersionInput): CostChanges {
  const before = costBodyOf(initial)
  return Object.fromEntries(
    Object.entries(costBodyOf(values)).filter(([field, value]) => !isSame(value, before[field as keyof CostBody])),
  )
}

/** The typed text with "1,500" and " 1500 " alike, and without the keys; an emptied field still counts as a change. */
const plainOf = (values: VersionInput) =>
  JSON.stringify(values, (field, value: unknown) => {
    if (field === 'key') return undefined
    if (typeof value !== 'string') return value
    return field === 'name' || field === 'label' || field === 'city' ? value.trim() : (wholeOf(value) ?? value.trim())
  })

export const isSameVersion = (values: VersionInput, initial: VersionInput) => plainOf(values) === plainOf(initial)

const BASIC_FIELDS = ['name', 'days', 'payingGuests', 'staff', 'vehicles', 'kmPerLitre', 'petrolPrice'] as const
const LINE_FIELDS = ['label', 'price', 'km', 'nights', 'quantity'] as const
const CITY_FIELDS = ['city', 'extraKm', 'extraAmount', 'sellingPrice'] as const

export type CostField =
  | (typeof BASIC_FIELDS)[number]
  | `lines.${number}.${(typeof LINE_FIELDS)[number]}`
  | `cities.${number}.${(typeof CITY_FIELDS)[number]}`

/** The form field of an API error; the names are the same. Null for a field the form does not show. */
export function costFieldOf(apiField: string): CostField | null {
  const [list, index, field] = apiField.split('.')
  const known: readonly string[] = { lines: LINE_FIELDS, cities: CITY_FIELDS }[list ?? ''] ?? []
  const isListField = /^\d+$/.test(index ?? '') && known.includes(field ?? '')
  const isBasic = (BASIC_FIELDS as readonly string[]).includes(apiField)
  return isBasic || isListField ? (apiField as CostField) : null
}

type RowErrors = Record<string, unknown> | undefined

/** The first marked field, from the top of the page down. */
export function firstCostError(errors: Record<string, unknown>): CostField | null {
  const basic = BASIC_FIELDS.find((field) => errors[field])
  if (basic) return basic
  for (const [list, fields] of [['lines', LINE_FIELDS] as const, ['cities', CITY_FIELDS] as const]) {
    // Array.from fills the holes of an error list, so the index is the row's place.
    for (const [index, row] of Array.from((errors[list] ?? []) as RowErrors[]).entries()) {
      const field = fields.find((name) => row?.[name])
      if (field) return `${list}.${index}.${field}` as CostField
    }
  }
  return null
}

export type CompanyInput = { name: string; price: string; city: string; note: string }

export const NEW_COMPANY: CompanyInput = { name: '', price: '', city: '', note: '' }

export const companiesFrom = (companies: readonly CompanyPrice[]): CompanyInput[] =>
  companies.map(({ name, price, city, note }) => ({ name, price: typed(price), city: city ?? '', note: note ?? '' }))

/** The whole list (AC-9); an empty city or note is null. */
export const companyBodyOf = (companies: readonly CompanyInput[]): Schemas['ReplaceCompanyPricesDto'] => ({
  companies: companies.map(({ name, price, city, note }) => ({
    name: name.trim(),
    price: numberOf(price),
    city: city.trim() || null,
    note: note.trim() || null,
  })),
})
