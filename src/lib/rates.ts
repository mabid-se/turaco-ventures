import { z } from 'zod'

import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'

// The rates of hotels (a night, spec M3-04) and vehicles (a day, spec M3-05): their lines and the shared rate dialog's
// form. The price's key differs by API (`pricePerNight`, `pricePerDay`); the form calls it `price`.

export type RateUnit = 'night' | 'day'

/** What hotel and vehicle rates share; the API leaves `costPrice` out for everyone but the super admin. */
export type SavedRate = {
  costPrice?: number | null
  validFrom: string | null
  validTo: string | null
  seasonLabel: string | null
}

/** "Always", or "June 1st, 2026 to August 31st, 2026". */
export const rateValidity = (rate: Pick<SavedRate, 'validFrom' | 'validTo'>) =>
  rate.validFrom && rate.validTo
    ? `${formatCalendarDate(rate.validFrom)} to ${formatCalendarDate(rate.validTo)}`
    : 'Always'

/** The line under a rate's price: when, the season, and the cost price for the super admin (decision 30). */
export const rateLine = (rate: SavedRate, showCost: boolean) =>
  [rateValidity(rate), rate.seasonLabel, showCost && rate.costPrice != null && `cost ${formatPKR(rate.costPrice)}`]
    .filter(Boolean)
    .join(' · ')

/** The 409 of a rate save: its dates clash with another rate, or a second rate has no dates. */
export const RATE_CLASH = 'Another rate already covers these dates. Only one rate can have no dates.'

const MAX_PRICE = 10_000_000
const isRupees = (text: string, min: number) =>
  /^\d{1,8}$/.test(text) && Number(text) >= min && Number(text) <= MAX_PRICE

/** Every rule in one check, so the price and the dates are told together. Both days count. */
export const rateSchema = (unit: RateUnit) =>
  z
    .object({
      price: z.string().trim(),
      costPrice: z.string().trim(),
      validFrom: z.string(),
      validTo: z.string(),
      seasonLabel: z.string().trim(),
    })
    .superRefine((rate, context) => {
      const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
      if (!isRupees(rate.price, 1)) issue('price', `Enter the price per ${unit}`)
      if (rate.costPrice && !isRupees(rate.costPrice, 0)) issue('costPrice', 'Enter the cost price in whole rupees')
      if (rate.validFrom && !rate.validTo) issue('validTo', 'Pick both dates, or neither')
      if (!rate.validFrom && rate.validTo) issue('validFrom', 'Pick both dates, or neither')
      if (rate.validFrom && rate.validTo && rate.validTo < rate.validFrom) {
        issue('validTo', 'Pick a To date on or after the From date')
      }
      if (rate.seasonLabel.length > 60) issue('seasonLabel', 'Use 60 characters or fewer')
    })

export type RateFormValues = z.output<ReturnType<typeof rateSchema>>

/** The form's values: empty for "Add", or the saved rate with its price under `price`. */
export const rateDefaults = (rate?: SavedRate & { price: number }): RateFormValues => ({
  price: rate ? String(rate.price) : '',
  costPrice: rate?.costPrice != null ? String(rate.costPrice) : '',
  validFrom: rate?.validFrom ?? '',
  validTo: rate?.validTo ?? '',
  seasonLabel: rate?.seasonLabel ?? '',
})

export type RateBody = SavedRate & { price: number }

/** The rate to send; the cost price only from the super admin (the API answers 403 otherwise). */
export const rateBody = (values: RateFormValues, showCost: boolean): RateBody => ({
  price: Number(values.price),
  ...(showCost && { costPrice: values.costPrice === '' ? null : Number(values.costPrice) }),
  validFrom: values.validFrom || null,
  validTo: values.validTo || null,
  seasonLabel: values.seasonLabel || null,
})

/** The body with the price under the API's key, for example `pricePerDay`. */
export const pricedAs = <Key extends string>(key: Key, { price, ...rest }: RateBody) =>
  ({ [key]: price, ...rest }) as Record<Key, number> & SavedRate
