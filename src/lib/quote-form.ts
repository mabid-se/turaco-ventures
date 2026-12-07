import type { components } from '@/lib/api/generated/schema'
import { OTHER_CITY } from '@/lib/constants'

/*
  Small pieces shared by the quote forms: the request body type (spec M4-07) and the count and city rules the staff lead
  form uses (spec M4-02, from M1-05 and M1-06).
*/

/** What a form sends to `POST /public/quote-requests`; useQuoteRequest adds the submission key. */
export type QuoteRequestBody = Omit<components['schemas']['CreateQuoteRequestDto'], 'submissionKey'>

export const isCount = (value: string, min: number, max = Number.POSITIVE_INFINITY) =>
  /^\d+$/.test(value.trim()) && Number(value) >= min && Number(value) <= max

/** "Which city?" for "Other city" (spec M1-06 Decision Q5), as [field, message] for the given field name. */
export function otherCityIssues(city: string, typed: string, field: string): [string, string][] {
  if (city !== OTHER_CITY) return []
  if (!typed.trim()) return [[field, 'Enter your city']]
  return typed.trim().length > 120 ? [[field, 'Use at most 120 characters']] : []
}

/** The listed city, or the typed one for "Other city" (spec M1-06 Decision Q5). */
export const cityOf = (city: string, typed: string) => (city === OTHER_CITY ? typed.trim() : city)
