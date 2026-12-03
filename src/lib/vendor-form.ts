import { z } from 'zod'

import { hasOtherCode, OTHER_CODE_ISSUE, phoneOf } from '@/lib/contact-details'
import { splitPhone } from '@/lib/profile'
import {
  type CreateVendor,
  inTypeOrder,
  VENDOR_TYPES,
  type VendorChanges,
  type VendorDetail,
  type VendorType,
} from '@/lib/vendors'

// The vendor Details form (spec M3-02 AC-8, AC-10): its values, checks with the API M3-01 limits, and the create and
// update bodies it sends.

/** Every field of the Details form; text, so react-hook-form can tell what changed. */
export type VendorFormInput = {
  name: string
  types: VendorType[]
  contactPerson: string
  country: string
  otherCode: string
  phoneNumber: string
  secondaryContactName: string
  secondCountry: string
  secondOtherCode: string
  secondPhoneNumber: string
  city: string
  address: string
  notes: string
}

/** The form's starting values: empty with Pakistan for "Add vendor", the saved vendor for "Edit". */
export function vendorDefaults(vendor?: VendorDetail): VendorFormInput {
  const phone = splitPhone(vendor?.phone ?? null)
  const second = splitPhone(vendor?.secondaryPhone ?? null)
  return {
    name: vendor?.name ?? '',
    types: vendor ? inTypeOrder(vendor.types) : [],
    contactPerson: vendor?.contactPerson ?? '',
    ...phone,
    secondaryContactName: vendor?.secondaryContactName ?? '',
    secondCountry: second.country,
    secondOtherCode: second.otherCode,
    secondPhoneNumber: second.phoneNumber,
    city: vendor?.city ?? '',
    address: vendor?.address ?? '',
    notes: vendor?.notes ?? '',
  }
}

const PHONE_PATTERN = /^[\d\s\-()]{6,20}$/
const PHONE_MESSAGE = 'Enter a phone number, for example 300 1234567'
const upTo = (max: number) => z.string().max(max, `Use at most ${max.toLocaleString('en-US')} characters`)

/** The Details checks before sending (spec M3-02 AC-8); limits as API M3-01 AC-4. */
export const vendorSchema = z
  .object({
    name: z.string().trim().min(1, "Enter the vendor's name").pipe(upTo(120)),
    types: z.array(z.enum(VENDOR_TYPES as [VendorType, ...VendorType[]])).min(1, 'Pick at least one type'),
    contactPerson: z.string().trim().pipe(upTo(120)),
    country: z.string(),
    otherCode: z.string(),
    phoneNumber: z.string().trim().regex(PHONE_PATTERN, PHONE_MESSAGE),
    secondaryContactName: z.string().trim().pipe(upTo(120)),
    secondCountry: z.string(),
    secondOtherCode: z.string(),
    secondPhoneNumber: z.string(),
    city: z.string().trim().pipe(upTo(100)),
    address: z.string().trim().pipe(upTo(300)),
    notes: z.string().trim().pipe(upTo(2000)),
  })
  .superRefine((values, context) => {
    const issue = (path: keyof VendorFormInput, message: string) =>
      context.addIssue({ code: 'custom', path: [path], message })
    const second = values.secondPhoneNumber.trim()
    if (second && !PHONE_PATTERN.test(second)) issue('secondPhoneNumber', PHONE_MESSAGE)
    if (!hasOtherCode({ country: values.country, otherCode: values.otherCode })) {
      issue('otherCode', OTHER_CODE_ISSUE.message)
    }
    if (second && !hasOtherCode({ country: values.secondCountry, otherCode: values.secondOtherCode })) {
      issue('secondOtherCode', OTHER_CODE_ISSUE.message)
    }
  })

const pairOf = (country: string, otherCode: string, phoneNumber: string) =>
  phoneNumber.trim() ? phoneOf({ country, otherCode: otherCode.trim(), phoneNumber: phoneNumber.trim() }) : null

/** What each form value means to the API, one entry per field group. */
function apiValues(values: VendorFormInput) {
  const optional = (text: string) => text.trim() || null
  return {
    name: values.name.trim(),
    types: inTypeOrder(values.types),
    phone: pairOf(values.country, values.otherCode, values.phoneNumber),
    contactPerson: optional(values.contactPerson),
    second: pairOf(values.secondCountry, values.secondOtherCode, values.secondPhoneNumber),
    secondaryContactName: optional(values.secondaryContactName),
    city: optional(values.city),
    address: optional(values.address),
    notes: optional(values.notes),
  }
}

type ApiValues = ReturnType<typeof apiValues>
type Phone = ApiValues['phone']

/** The same phone however it is typed: "300 1234567" and "3001234567" are one number. */
const samePhone = (a: Phone, b: Phone) =>
  a?.countryCode === b?.countryCode && a?.phoneNumber.replace(/\D/g, '') === b?.phoneNumber.replace(/\D/g, '')

const BODY_OF: { [Key in keyof ApiValues]: (value: ApiValues[Key]) => VendorChanges } = {
  name: (name) => ({ name }),
  types: (types) => ({ types }),
  phone: (phone) => ({ countryCode: phone?.countryCode, phoneNumber: phone?.phoneNumber }),
  contactPerson: (contactPerson) => ({ contactPerson }),
  second: (second) => ({
    secondaryCountryCode: second?.countryCode ?? null,
    secondaryPhoneNumber: second?.phoneNumber ?? null,
  }),
  secondaryContactName: (secondaryContactName) => ({ secondaryContactName }),
  city: (city) => ({ city }),
  address: (address) => ({ address }),
  notes: (notes) => ({ notes }),
}

const isSame = (key: keyof ApiValues, before: ApiValues, after: ApiValues) =>
  key === 'phone' || key === 'second'
    ? samePhone(before[key], after[key])
    : JSON.stringify(before[key]) === JSON.stringify(after[key])

/** The `PATCH` body: only the groups that differ from the saved vendor (spec M3-02 AC-10); `{}` when none. */
export function vendorChanges(saved: VendorFormInput, current: VendorFormInput): VendorChanges {
  const before = apiValues(saved)
  const after = apiValues(current)
  return (Object.keys(after) as (keyof ApiValues)[])
    .filter((key) => !isSame(key, before, after))
    .reduce<VendorChanges>(
      (body, key) => ({ ...body, ...(BODY_OF[key] as (value: unknown) => VendorChanges)(after[key]) }),
      {},
    )
}

/** The `POST` body for "Add vendor" (spec M3-02 AC-8): empty optional fields are left out. */
export function createVendorBody(values: VendorFormInput): CreateVendor {
  const { name, types, phone, second, ...optional } = apiValues(values)
  const body: CreateVendor = { name, types, countryCode: phone?.countryCode, phoneNumber: phone?.phoneNumber }
  for (const [key, value] of Object.entries(optional)) {
    if (value) Object.assign(body, { [key]: value })
  }
  if (second)
    Object.assign(body, { secondaryCountryCode: second.countryCode, secondaryPhoneNumber: second.phoneNumber })
  return body
}

// API field names (API M3-01 AC-4) → the form field that shows the message.
const FIELD_OF: Record<string, keyof VendorFormInput> = {
  name: 'name',
  types: 'types',
  countryCode: 'phoneNumber',
  phoneNumber: 'phoneNumber',
  contactPerson: 'contactPerson',
  secondaryContactName: 'secondaryContactName',
  secondaryCountryCode: 'secondPhoneNumber',
  secondaryPhoneNumber: 'secondPhoneNumber',
  city: 'city',
  address: 'address',
  notes: 'notes',
}

/** The form field for an API field error, or null when the form has no such field. */
export const vendorFieldOf = (apiField: string) => FIELD_OF[apiField] ?? null
