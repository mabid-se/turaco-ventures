import { z } from 'zod'

import { PHONE_COUNTRY_CODES } from '@/lib/constants'

/*
  The visitor's contact details, shared by the public forms (spec M1-02 AC-5 for the contact form, M1-05 AC-9 for the
  quote dialog, M1-06 for the quote form). The limits are the API DTOs' (API M1-04); openapi.json does not carry them.
*/

const PHONE_PATTERN = /^[\d\s\-()]{6,20}$/
const COUNTRY_CODE_PATTERN = /^\+?\d{1,3}$/

export const optionalText = (max: number, message: string) => z.string().trim().max(max, message)

/** "Your city (optional)" of the contact form (M1-02) and the quote form (M1-06), as the API's `city`. */
export const cityRule = optionalText(120, 'Use at most 120 characters')

/** Name, phone (country code or a typed code for "Other countries"), contact choice, email, honeypot and token. */
export const contactDetailsShape = {
  name: z.string().trim().min(2, 'Enter your name').max(120, 'Use at most 120 characters'),
  country: z.string(),
  otherCode: z.string().trim(),
  phoneNumber: z.string().trim().regex(PHONE_PATTERN, 'Enter a phone number, for example 300 1234567'),
  preferredContact: z.enum(['whatsapp', 'call']),
  email: optionalText(254, 'Use at most 254 characters').refine(
    (email) => email === '' || z.email().safeParse(email).success,
    'Enter a valid email, for example name@example.com',
  ),
  website: z.string(),
  turnstileToken: z.string().min(1, 'Complete the security check'),
}

/** "Other countries" needs a typed code; checked with the other fields' errors, so every problem shows at once. */
export const hasOtherCode = (values: { country: string; otherCode: string }) =>
  values.country !== 'other' || COUNTRY_CODE_PATTERN.test(values.otherCode.trim())

export const OTHER_CODE_ISSUE = {
  path: ['otherCode'],
  message: 'Enter a country code, for example +49',
  when: () => true,
}

/** The chosen country's code, or the typed one for "Other countries", with the number. */
export function phoneOf(values: { country: string; otherCode: string; phoneNumber: string }) {
  const chosen = PHONE_COUNTRY_CODES.find((option) => option.value === values.country)
  return { countryCode: chosen?.code ?? values.otherCode, phoneNumber: values.phoneNumber }
}

/** The message for a failed or tampered security check (API 400 on `turnstileToken` or `website`). */
export const TURNSTILE_FAILED = 'The security check failed. Please try again.'
