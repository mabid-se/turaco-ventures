import { z } from 'zod'

import type { components } from '@/lib/api/generated/schema'
import { nameRule, newPasswordRule } from '@/lib/auth'
import { OTHER_CITY, PHONE_COUNTRY_CODES, PICKUP_CITIES } from '@/lib/constants'
import { hasOtherCode, OTHER_CODE_ISSUE, phoneOf } from '@/lib/contact-details'

/*
  The profile page's form rules and the request it sends (spec M2-07). The API limits are API M2-14's; the texts are
  the approved mockup m2-12's.
*/

type Me = components['schemas']['MeResponseDto']
export type ProfileChanges = components['schemas']['UpdateMeDto']

/** Every field of the "Your details" form as text, so react-hook-form can tell what changed. */
export type ProfileFormInput = {
  name: string
  country: string
  otherCode: string
  phoneNumber: string
  secondCountry: string
  secondOtherCode: string
  secondPhoneNumber: string
  preferredContact: '' | 'whatsapp' | 'call'
  city: string
  otherCity: string
  dateOfBirth: string
  emergencyName: string
  emergencyCountry: string
  emergencyOtherCode: string
  emergencyPhoneNumber: string
}

const PAKISTAN = 'pk'
// The longest code first, so +971 wins over a shorter code; +1 is the USA (listed before Canada).
const LISTED_CODES = PHONE_COUNTRY_CODES.filter((option) => option.code).sort(
  (a, b) => (b.code?.length ?? 0) - (a.code?.length ?? 0),
)

/** A saved E.164 phone as the phone field's country, typed code and number ("+923001234567" → pk, "300 1234567"). */
export function splitPhone(phone: string | null) {
  if (!phone) return { country: PAKISTAN, otherCode: '', phoneNumber: '' }
  const listed = LISTED_CODES.find((option) => phone.startsWith(option.code ?? ''))
  if (!listed) {
    // Unlisted codes: assume the API's country codes have one to three digits; two is the most common.
    const match = /^(\+\d{2})(\d+)$/.exec(phone)
    return { country: 'other', otherCode: match?.[1] ?? '', phoneNumber: match?.[2] ?? phone }
  }
  const number = phone.slice(listed.code?.length ?? 0)
  const pakistani = listed.value === PAKISTAN && /^(\d{3})(\d{7})$/.exec(number)
  return { country: listed.value, otherCode: '', phoneNumber: pakistani ? `${pakistani[1]} ${pakistani[2]}` : number }
}

const isListedCity = (city: string) => PICKUP_CITIES.some((option) => option.value === city && city !== OTHER_CITY)

/** The form's starting values from `GET /me` (spec M2-07 AC-3); a city outside the list is "Other city". */
export function profileDefaults(me: Me): ProfileFormInput {
  const phone = splitPhone(me.phone)
  const second = splitPhone(me.secondPhone)
  const emergency = splitPhone(me.emergencyContact?.phone ?? null)
  const city = me.city ?? ''
  return {
    name: me.name,
    ...phone,
    secondCountry: second.country,
    secondOtherCode: second.otherCode,
    secondPhoneNumber: second.phoneNumber,
    preferredContact: me.preferredContact ?? '',
    city: !city || isListedCity(city) ? city : OTHER_CITY,
    otherCity: !city || isListedCity(city) ? '' : city,
    dateOfBirth: me.dateOfBirth ?? '',
    emergencyName: me.emergencyContact?.name ?? '',
    emergencyCountry: emergency.country,
    emergencyOtherCode: emergency.otherCode,
    emergencyPhoneNumber: emergency.phoneNumber,
  }
}

const pairOf = (country: string, otherCode: string, phoneNumber: string) =>
  phoneNumber.trim() ? phoneOf({ country, otherCode: otherCode.trim(), phoneNumber: phoneNumber.trim() }) : null

/** What each form value means to the API, one entry per `PATCH /me` field group. */
function apiValues(values: ProfileFormInput) {
  const emergencyPhone = pairOf(values.emergencyCountry, values.emergencyOtherCode, values.emergencyPhoneNumber)
  const emergencyName = values.emergencyName.trim()
  const city = values.city === OTHER_CITY ? values.otherCity.trim() : values.city
  return {
    name: values.name.trim(),
    phone: pairOf(values.country, values.otherCode, values.phoneNumber),
    second: pairOf(values.secondCountry, values.secondOtherCode, values.secondPhoneNumber),
    city: city || null,
    preferredContact: values.preferredContact || null,
    dateOfBirth: values.dateOfBirth || null,
    emergency: emergencyName && emergencyPhone ? { name: emergencyName, ...emergencyPhone } : null,
  }
}

type ApiValues = ReturnType<typeof apiValues>

/** Each group as the `PATCH /me` fields it sends; `null` clears it (API M2-14 AC-5). */
const BODY_OF: { [Key in keyof ApiValues]: (value: ApiValues[Key]) => ProfileChanges } = {
  name: (name) => ({ name }),
  phone: (phone) => phone ?? { phoneNumber: null },
  second: (second) =>
    second
      ? { secondCountryCode: second.countryCode, secondPhoneNumber: second.phoneNumber }
      : { secondPhoneNumber: null },
  city: (city) => ({ city }),
  preferredContact: (preferredContact) => ({ preferredContact }),
  dateOfBirth: (dateOfBirth) => ({ dateOfBirth }),
  emergency: (emergencyContact) => ({ emergencyContact }),
}

/** The `PATCH /me` body: only the groups that differ from the saved values (spec M2-07 AC-4, AC-5); `{}` when none. */
export function profileChanges(saved: ProfileFormInput, current: ProfileFormInput): ProfileChanges {
  const before = apiValues(saved)
  const after = apiValues(current)
  return (Object.keys(after) as (keyof ApiValues)[])
    .filter((key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]))
    .reduce<ProfileChanges>(
      (body, key) => ({ ...body, ...(BODY_OF[key] as (value: unknown) => ProfileChanges)(after[key]) }),
      {},
    )
}

const PHONE_PATTERN = /^[\d\s\-()]{6,20}$/
const PHONE_MESSAGE = 'Enter a phone number like 300 1234567'
const BOTH_MESSAGE = 'Enter both a name and a phone, or leave both empty'
const TOO_LONG = 'Use at most 100 characters'

const PHONES = [
  ['country', 'otherCode', 'phoneNumber'],
  ['secondCountry', 'secondOtherCode', 'secondPhoneNumber'],
  ['emergencyCountry', 'emergencyOtherCode', 'emergencyPhoneNumber'],
] as const

/** Field checks before sending (spec M2-07 AC-6); every optional field may stay empty. */
const text = z.string()

/** Field checks before sending (spec M2-07 AC-6); every optional field may stay empty. */
export const profileSchema = (today: string) =>
  z
    .object({
      name: nameRule,
      country: text,
      otherCode: text,
      phoneNumber: text,
      secondCountry: text,
      secondOtherCode: text,
      secondPhoneNumber: text,
      preferredContact: z.enum(['', 'whatsapp', 'call']),
      city: text,
      otherCity: z.string().trim().max(100, TOO_LONG),
      dateOfBirth: text,
      emergencyName: z.string().trim().max(100, TOO_LONG),
      emergencyCountry: text,
      emergencyOtherCode: text,
      emergencyPhoneNumber: text,
    })
    .superRefine((values, context) => {
      const issue = (path: keyof ProfileFormInput, message: string) =>
        context.addIssue({ code: 'custom', path: [path], message })
      for (const [country, otherCode, phoneNumber] of PHONES) {
        const number = values[phoneNumber].trim()
        if (number && !PHONE_PATTERN.test(number)) issue(phoneNumber, PHONE_MESSAGE)
        if (number && !hasOtherCode({ country: values[country], otherCode: values[otherCode] }))
          issue(otherCode, OTHER_CODE_ISSUE.message)
      }
      const hasName = Boolean(values.emergencyName.trim())
      const hasPhone = Boolean(values.emergencyPhoneNumber.trim())
      if (hasName && !hasPhone) issue('emergencyPhoneNumber', BOTH_MESSAGE)
      if (hasPhone && !hasName) issue('emergencyName', BOTH_MESSAGE)
      if (values.dateOfBirth > today) issue('dateOfBirth', 'Choose a date before today')
    })

// API field names (API M2-14 Error behavior) → the form field that shows the message.
const FIELD_OF: Record<string, keyof ProfileFormInput> = {
  name: 'name',
  countryCode: 'phoneNumber',
  phoneNumber: 'phoneNumber',
  secondCountryCode: 'secondPhoneNumber',
  secondPhoneNumber: 'secondPhoneNumber',
  city: 'city',
  dateOfBirth: 'dateOfBirth',
  emergencyContact: 'emergencyName',
  'emergencyContact.name': 'emergencyName',
  'emergencyContact.countryCode': 'emergencyPhoneNumber',
  'emergencyContact.phoneNumber': 'emergencyPhoneNumber',
}

/** The form field for an API field error, or null when the form has no such field. */
export const profileFieldOf = (apiField: string) => FIELD_OF[apiField] ?? null

/** The password card's checks (spec M2-07 AC-9). */
export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: newPasswordRule(),
    confirmPassword: z.string(),
    revokeOtherSessions: z.boolean(),
  })
  .refine((values) => values.confirmPassword === values.newPassword, {
    path: ['confirmPassword'],
    message: 'The two passwords do not match',
  })

export type PasswordFormValues = z.infer<typeof passwordSchema>

const PROVIDER_NAMES = { google: 'Google', facebook: 'Facebook' } as const

/** The Password card's notice for someone with no password, only Google or Facebook (spec M2-07 AC-10). */
export function socialOnlyNotice(methods: Me['signInMethods']) {
  if (methods.includes('email')) return null
  const names = methods.filter((method) => method !== 'email').map((method) => PROVIDER_NAMES[method])
  const buttons = names.map((name) => `"Continue with ${name}"`).join(' or ')
  return {
    title: `You sign in with ${names.join(' and ')}`,
    line: `Your account has no password to change. Keep using ${buttons} on the sign-in page.`,
  }
}
