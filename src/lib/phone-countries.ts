import metadata from 'libphonenumber-js/metadata.min.json'

/*
  The phone field's country codes (spec M3-09): the eight most used first, then every other country A to Z. The codes
  come from libphonenumber-js (Decision Q1 A) and the names from the browser's English country names; nothing is
  fetched. The value is the country's ISO code in lower case ("pk", "de").
*/

export type PhoneCountryOption = { value: string; label: string; code: string }

/** The most used codes, in this order (spec M1-02 AC-4, M3-09 AC-1). */
const MOST_USED: PhoneCountryOption[] = [
  { value: 'pk', label: 'Pakistan +92', code: '+92' },
  { value: 'ae', label: 'UAE +971', code: '+971' },
  { value: 'sa', label: 'Saudi Arabia +966', code: '+966' },
  { value: 'qa', label: 'Qatar +974', code: '+974' },
  { value: 'om', label: 'Oman +968', code: '+968' },
  { value: 'gb', label: 'UK +44', code: '+44' },
  { value: 'us', label: 'USA +1', code: '+1' },
  { value: 'ca', label: 'Canada +1', code: '+1' },
]

/** Calling code → its countries, the main one first ("7" → RU, KZ); "001" marks codes of no country. */
const CODES = Object.entries(metadata.country_calling_codes as Record<string, string[]>)

const names = new Intl.DisplayNames(['en'], { type: 'region' })
const isMostUsed = (value: string) => MOST_USED.some((option) => option.value === value)

const OTHERS: PhoneCountryOption[] = CODES.flatMap(([code, regions]) =>
  regions
    .filter((region) => /^[A-Z]{2}$/.test(region) && !isMostUsed(region.toLowerCase()))
    .map((region) => ({ value: region.toLowerCase(), name: names.of(region) ?? region, code: `+${code}` })),
)
  .sort((a, b) => a.name.localeCompare(b.name, 'en'))
  .map(({ value, name, code }) => ({ value, label: `${name} +${code.slice(1)}`, code }))

/** Every phone box's list (spec M3-09 AC-1). */
export const PHONE_COUNTRIES: readonly PhoneCountryOption[] = [...MOST_USED, ...OTHERS]

/** The code's country for a saved phone: the most used first (USA for +1, UK for +44), else the code's main one (AC-6). */
const COUNTRY_OF_CODE = new Map<string, string>(
  CODES.filter(([, regions]) => /^[A-Z]{2}$/.test(regions[0] ?? '')).map(([code, regions]) => [
    `+${code}`,
    MOST_USED.find((option) => option.code === `+${code}`)?.value ?? regions[0]!.toLowerCase(),
  ]),
)

/** A saved E.164 phone as its country and the rest of the number ("+4915112345678" → de, "15112345678"); AC-5. */
export function countryOfPhone(phone: string): { country: string; code: string; number: string } | null {
  // Calling codes are one to three digits and none starts another, so the first known prefix is the code.
  for (const length of [2, 3, 4]) {
    const code = phone.slice(0, length)
    const country = COUNTRY_OF_CODE.get(code)
    if (country) return { country, code, number: phone.slice(length) }
  }
  return null
}

/** The calling code of a list value ("de" → "+49"). */
export const codeOfCountry = (value: string) => PHONE_COUNTRIES.find((option) => option.value === value)?.code
