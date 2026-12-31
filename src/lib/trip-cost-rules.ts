import { z } from 'zod'

import { wholeOf } from '@/lib/quotation-plan'
import { type CityInput, type CompanyInput, LINE_TYPES, type LineInput } from '@/lib/trip-costs'

/*
  The checks before a preview or a save (spec M9-01 Form rules): the API's limits, so a finished version is never
  refused. Apart from `lib/trip-costs`, which the cost cards load without zod.
*/

const MAX_PRICE = 10_000_000
const MAX_KM = 100_000

const isWithin = (value: string, min: number, max: number) => {
  const whole = wholeOf(value)
  return whole !== undefined && whole >= min && whole <= max
}
const rangeText = (min: number, max: number) => `Type ${min} to ${max.toLocaleString('en-US')}`
const count = (min: number, max: number) => z.string().refine((value) => isWithin(value, min, max), rangeText(min, max))

/** Why a price is refused, or null; `text` says what to type when it is not a whole number from `min`. */
function priceIssue(value: string, min: number, text: string) {
  if (!isWithin(value, min, Infinity)) return text
  return isWithin(value, min, MAX_PRICE) ? null : 'Type PKR 10,000,000 or less'
}

const named = (max: number, message: string) =>
  z.string().trim().min(1, message).max(max, `Use ${max} characters or fewer`)

type Issue = [field: string, message: string | null]

const addIssues = (ctx: z.RefinementCtx, issues: Issue[]) => {
  for (const [field, message] of issues) if (message) ctx.addIssue({ code: 'custom', path: [field], message })
}
const nameIssue = (value: string, max: number, message: string) =>
  named(max, message).safeParse(value).error?.issues[0]?.message ?? null
const rangeIssue = (value: string, min: number, max: number) => (isWithin(value, min, max) ? null : rangeText(min, max))

const COUNT_LIMITS = { km: MAX_KM, nights: 30, quantity: 1000 }

/** A line is checked on the fields of its type only (AC-3). */
const lineSchema = z.custom<LineInput>().superRefine((line, ctx) => {
  const { price, count: counted } = LINE_TYPES[line.type]
  addIssues(ctx, [
    ['label', nameIssue(line.label, 100, 'Type a name')],
    ['price', price ? priceIssue(line.price, 0, 'Type whole rupees, 0 or more') : null],
    ...(counted
      ? [[counted.field, rangeIssue(line[counted.field], 0, COUNT_LIMITS[counted.field])] satisfies Issue]
      : []),
  ])
})

const cityName = ({ city }: CityInput) => city.trim().toLowerCase()

const citySchema = z.custom<CityInput>().superRefine((city, ctx) =>
  addIssues(ctx, [
    ['city', nameIssue(city.city, 60, 'Type a city')],
    ['extraKm', rangeIssue(city.extraKm, 0, MAX_KM)],
    ['extraAmount', priceIssue(city.extraAmount, 0, 'Type whole rupees, 0 or more')],
    ['sellingPrice', city.sellingPrice.trim() ? priceIssue(city.sellingPrice, 1, 'Type 1 or more') : null],
  ]),
)

const citiesSchema = z.array(citySchema).superRefine((cities, ctx) => {
  const names = cities.map(cityName)
  names.forEach((name, index) => {
    if (name && names.indexOf(name) !== index)
      ctx.addIssue({ code: 'custom', path: [index, 'city'], message: 'List each city once' })
  })
})

export const versionSchema = z.object({
  name: named(100, 'Type a name'),
  days: count(1, 30),
  payingGuests: count(1, 1000),
  staff: count(0, 1000),
  vehicles: count(1, 1000),
  kmPerLitre: count(1, 1000),
  petrolPrice: z.string().superRefine((value, ctx) => {
    const message = priceIssue(value, 0, 'Type whole rupees')
    if (message) ctx.addIssue({ code: 'custom', message })
  }),
  lines: z.array(lineSchema),
  cities: citiesSchema,
})

export const companiesSchema = z.object({
  companies: z.array(
    z.custom<CompanyInput>().superRefine((company, ctx) =>
      addIssues(ctx, [
        ['name', nameIssue(company.name, 100, 'Type a name')],
        ['price', priceIssue(company.price, 1, 'Type 1 or more')],
        ['city', company.city.trim().length > 60 ? 'Use 60 characters or fewer' : null],
        ['note', company.note.trim().length > 200 ? 'Use 200 characters or fewer' : null],
      ]),
    ),
  ),
})
