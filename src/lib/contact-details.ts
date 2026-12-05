import { z } from 'zod'

import { codeOfCountry } from '@/lib/phone-countries'

/*
  The visitor's contact details, shared by the public forms (spec M1-02 AC-5 for the contact form, M1-05 AC-9 for the
  quote dialog, M1-06 for the quote form). The limits are the API DTOs' (API M1-04); openapi.json does not carry them.
*/

const PHONE_PATTERN = /^[\d\s\-()]{6,20}$/

export const optionalText = (max: number, message: string) => z.string().trim().max(max, message)

/** "Your city (optional)" of the contact form (M1-02) and the quote form (M1-06), as the API's `city`. */
export const cityRule = optionalText(120, 'Use at most 120 characters')

/** Name, phone (a country from the list, spec M3-09, and the number), contact choice, email, honeypot and token. */
export const contactDetailsShape = {
  name: z.string().trim().min(2, 'Enter your name').max(120, 'Use at most 120 characters'),
  country: z.string(),
  phoneNumber: z.string().trim().regex(PHONE_PATTERN, 'Enter a phone number, for example 300 1234567'),
  preferredContact: z.enum(['whatsapp', 'call']),
  email: optionalText(254, 'Use at most 254 characters').refine(
    (email) => email === '' || z.email().safeParse(email).success,
    'Enter a valid email, for example name@example.com',
  ),
  website: z.string(),
  turnstileToken: z.string().min(1, 'Complete the security check'),
}

/** The chosen country's code with the number (spec M3-09 AC-4: Germany sends +49). */
export function phoneOf(values: { country: string; phoneNumber: string }) {
  return { countryCode: codeOfCountry(values.country) ?? '', phoneNumber: values.phoneNumber }
}

/** The message for a failed or tampered security check (API 400 on `turnstileToken` or `website`). */
export const TURNSTILE_FAILED = 'The security check failed. Please try again.'
