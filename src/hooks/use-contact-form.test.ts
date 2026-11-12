import { describe, expect, it } from 'vitest'

import { contactFormSchema, toContactRequest, type ContactFormInput } from './use-contact-form'

const VALID: ContactFormInput = {
  name: 'Ayesha Khan',
  country: 'pk',
  otherCode: '',
  phoneNumber: '300 1234567',
  preferredContact: 'whatsapp',
  email: '',
  city: '',
  message: '',
  website: '',
  turnstileToken: 'token-from-cloudflare',
}

const errorsOf = (values: Partial<ContactFormInput>) => {
  const result = contactFormSchema.safeParse({ ...VALID, ...values })
  if (result.success) return {}
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path.join('.'), issue.message]))
}

describe('contactFormSchema (spec M1-02 AC-5)', () => {
  it('accepts a valid form and trims the values', () => {
    const result = contactFormSchema.parse({ ...VALID, name: '  Ayesha Khan ', city: ' Lahore ' })

    expect(result.name).toBe('Ayesha Khan')
    expect(result.city).toBe('Lahore')
  })

  it('rejects a short name', () => {
    expect(errorsOf({ name: ' A ' })).toEqual({ name: 'Enter your name' })
    expect(errorsOf({ name: 'A'.repeat(121) })).toEqual({ name: 'Use at most 120 characters' })
  })

  it('rejects a bad phone and country code', () => {
    expect(errorsOf({ phoneNumber: '12345' })).toEqual({
      phoneNumber: 'Enter a phone number, for example 300 1234567',
    })
    expect(errorsOf({ phoneNumber: '0300-123+4567' })).toEqual({
      phoneNumber: 'Enter a phone number, for example 300 1234567',
    })
    expect(errorsOf({ phoneNumber: '(0300) 123-4567' })).toEqual({})
    expect(errorsOf({ country: 'other', otherCode: '49x' })).toEqual({
      otherCode: 'Enter a country code, for example +49',
    })
    expect(errorsOf({ country: 'other', otherCode: '+49' })).toEqual({})
    expect(errorsOf({ country: 'pk', otherCode: 'ignored' })).toEqual({})
  })

  it('reports the country code together with the other bad fields', () => {
    expect(errorsOf({ name: '', country: 'other', otherCode: '' })).toEqual({
      name: 'Enter your name',
      otherCode: 'Enter a country code, for example +49',
    })
  })

  it('rejects a bad email and long optional fields', () => {
    expect(errorsOf({ email: 'ayesha@' })).toEqual({ email: 'Enter a valid email, for example name@example.com' })
    expect(errorsOf({ email: ' ' })).toEqual({})
    expect(errorsOf({ city: 'L'.repeat(121) })).toEqual({ city: 'Use at most 120 characters' })
    expect(errorsOf({ message: 'M'.repeat(2001) })).toEqual({ message: 'Use at most 2,000 characters' })
  })

  it('requires the security check', () => {
    expect(errorsOf({ turnstileToken: '' })).toEqual({ turnstileToken: 'Complete the security check' })
  })
})

describe('toContactRequest (spec M1-02 AC-6)', () => {
  it('sends the chosen code and only the optional fields that are filled', () => {
    const body = toContactRequest(contactFormSchema.parse({ ...VALID, city: 'Lahore' }))

    expect(body).toEqual({
      turnstileToken: 'token-from-cloudflare',
      website: '',
      name: 'Ayesha Khan',
      countryCode: '+92',
      phoneNumber: '300 1234567',
      preferredContact: 'whatsapp',
      city: 'Lahore',
    })
  })

  it('sends the typed code for Other countries', () => {
    const body = toContactRequest(contactFormSchema.parse({ ...VALID, country: 'other', otherCode: '+49' }))

    expect(body.countryCode).toBe('+49')
  })
})
