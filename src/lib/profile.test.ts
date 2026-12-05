import { describe, expect, it } from 'vitest'

import { customerUser } from '@/test/handlers/me'
import {
  passwordSchema,
  profileChanges,
  profileDefaults,
  profileFieldOf,
  type ProfileFormInput,
  profileSchema,
  socialOnlyNotice,
  splitPhone,
} from './profile'

const TODAY = '2026-11-30'

/** Amna with every field set, as `GET /me` answers. */
const amna = {
  ...customerUser,
  phone: '+923001234567',
  secondPhone: '+923217654321',
  city: 'Lahore',
  preferredContact: 'whatsapp',
  emergencyContact: { name: 'Ali Siddiqui', phone: '+923217654321' },
  dateOfBirth: '1994-03-14',
} as const

const errorsOf = (values: ProfileFormInput) => {
  const result = profileSchema(TODAY).safeParse(values)
  if (result.success) return {}
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path.join('.'), issue.message]))
}

describe('splitPhone (spec M2-07 Data behavior)', () => {
  it('splits a saved Pakistani number into the code and "300 1234567"', () => {
    expect(splitPhone('+923001234567')).toEqual({ country: 'pk', phoneNumber: '300 1234567' })
  })

  it('finds one of the most used codes', () => {
    expect(splitPhone('+971501234567')).toEqual({ country: 'ae', phoneNumber: '501234567' })
  })

  it('finds any other country by its code, as typed before under "Other countries" (spec M3-09 AC-5)', () => {
    expect(splitPhone('+4915112345678')).toEqual({ country: 'de', phoneNumber: '15112345678' })
    expect(splitPhone('+3831234567')).toEqual({ country: 'xk', phoneNumber: '1234567' })
  })

  it('picks the first country for a code several share: USA +1, Russia +7, UK +44 (spec M3-09 AC-6)', () => {
    expect(splitPhone('+14165550123')).toEqual({ country: 'us', phoneNumber: '4165550123' })
    expect(splitPhone('+74951234567')).toEqual({ country: 'ru', phoneNumber: '4951234567' })
    expect(splitPhone('+447911123456')).toEqual({ country: 'gb', phoneNumber: '7911123456' })
  })

  it('shows no phone as an empty Pakistani number', () => {
    expect(splitPhone(null)).toEqual({ country: 'pk', phoneNumber: '' })
  })
})

describe('profileDefaults (spec M2-07 AC-3)', () => {
  it('fills every field from GET /me', () => {
    expect(profileDefaults(amna)).toEqual({
      name: 'Amna Siddiqui',
      country: 'pk',
      phoneNumber: '300 1234567',
      secondCountry: 'pk',
      secondPhoneNumber: '321 7654321',
      preferredContact: 'whatsapp',
      city: 'Lahore',
      otherCity: '',
      dateOfBirth: '1994-03-14',
      emergencyName: 'Ali Siddiqui',
      emergencyCountry: 'pk',
      emergencyPhoneNumber: '321 7654321',
    })
  })

  it('shows a city outside the list as "Other city" with the name, and empty fields for nulls', () => {
    const values = profileDefaults({ ...customerUser, city: 'Sialkot' })

    expect(values).toMatchObject({ city: 'other', otherCity: 'Sialkot', preferredContact: '', dateOfBirth: '' })
    expect(values).toMatchObject({ phoneNumber: '', secondPhoneNumber: '', emergencyName: '' })
  })
})

describe('profileChanges (spec M2-07 AC-4, AC-5)', () => {
  const saved = profileDefaults(amna)

  it('is empty while nothing changed', () => {
    expect(profileChanges(saved, { ...saved })).toEqual({})
  })

  it('sends only the changed fields, each phone with its code', () => {
    const current = { ...saved, city: 'other', otherCity: ' Sialkot ', secondPhoneNumber: '333 5554444' }

    expect(profileChanges(saved, current)).toEqual({
      city: 'Sialkot',
      secondCountryCode: '+92',
      secondPhoneNumber: '333 5554444',
    })
  })

  it('sends the name, the phone pair, the contact choice, the date and the emergency contact', () => {
    const current = {
      ...saved,
      name: ' Amna S. ',
      country: 'de',
      preferredContact: 'call' as const,
      dateOfBirth: '1994-03-15',
      emergencyName: 'Usman Khan',
    }

    expect(profileChanges(saved, current)).toEqual({
      name: 'Amna S.',
      countryCode: '+49',
      phoneNumber: '300 1234567',
      preferredContact: 'call',
      dateOfBirth: '1994-03-15',
      emergencyContact: { name: 'Usman Khan', countryCode: '+92', phoneNumber: '321 7654321' },
    })
  })

  it('sends null for each field that was emptied', () => {
    const current = {
      ...saved,
      phoneNumber: '',
      secondPhoneNumber: ' ',
      city: 'other',
      otherCity: '',
      dateOfBirth: '',
      emergencyName: '',
      emergencyPhoneNumber: '',
    }

    expect(profileChanges(saved, current)).toEqual({
      phoneNumber: null,
      secondPhoneNumber: null,
      city: null,
      dateOfBirth: null,
      emergencyContact: null,
    })
  })
})

describe('profileSchema (spec M2-07 AC-6)', () => {
  const saved = profileDefaults(amna)

  it('accepts the saved details and empty optional fields', () => {
    expect(errorsOf(saved)).toEqual({})
    expect(errorsOf(profileDefaults(customerUser))).toEqual({})
  })

  it('asks for a name and a phone the shared rules accept', () => {
    expect(errorsOf({ ...saved, name: '  ', phoneNumber: '12', secondPhoneNumber: 'abc' })).toEqual({
      name: 'Enter your name',
      phoneNumber: 'Enter a phone number like 300 1234567',
      secondPhoneNumber: 'Enter a phone number like 300 1234567',
    })
  })

  it('wants both emergency fields or neither, and no date after today', () => {
    expect(errorsOf({ ...saved, emergencyPhoneNumber: '', dateOfBirth: '2026-12-01' })).toEqual({
      emergencyPhoneNumber: 'Enter both a name and a phone, or leave both empty',
      dateOfBirth: 'Choose a date before today',
    })
    expect(errorsOf({ ...saved, emergencyName: '' })).toEqual({
      emergencyName: 'Enter both a name and a phone, or leave both empty',
    })
  })
})

describe('profileFieldOf (spec M2-07 AC-6, a 400 from the API)', () => {
  it('names the form field that shows the API message', () => {
    expect(profileFieldOf('countryCode')).toBe('phoneNumber')
    expect(profileFieldOf('secondPhoneNumber')).toBe('secondPhoneNumber')
    expect(profileFieldOf('emergencyContact.phoneNumber')).toBe('emergencyPhoneNumber')
    expect(profileFieldOf('emergencyContact')).toBe('emergencyName')
    expect(profileFieldOf('dateOfBirth')).toBe('dateOfBirth')
    expect(profileFieldOf('somethingElse')).toBeNull()
  })
})

describe('passwordSchema (spec M2-07 AC-9)', () => {
  const valid = { currentPassword: 'old-pass', newPassword: 'new-pass-1', confirmPassword: 'new-pass-1' }
  const messages = (values: typeof valid) => {
    const result = passwordSchema.safeParse({ ...values, revokeOtherSessions: true })
    return result.success ? {} : Object.fromEntries(result.error.issues.map((i) => [i.path.join('.'), i.message]))
  }

  it('accepts matching new passwords of 8 characters or more', () => {
    expect(messages(valid)).toEqual({})
  })

  it('asks for the current password, 8 characters and matching passwords', () => {
    expect(messages({ currentPassword: '', newPassword: 'short', confirmPassword: 'other' })).toEqual({
      currentPassword: 'Enter your current password',
      newPassword: 'Use at least 8 characters',
      confirmPassword: 'The two passwords do not match',
    })
  })
})

describe('socialOnlyNotice (spec M2-07 AC-10)', () => {
  it('is nothing for a person with a password', () => {
    expect(socialOnlyNotice(['email', 'google'])).toBeNull()
  })

  it('names Google, Facebook or both', () => {
    expect(socialOnlyNotice(['google'])).toEqual({
      title: 'You sign in with Google',
      line: 'Your account has no password to change. Keep using "Continue with Google" on the sign-in page.',
    })
    expect(socialOnlyNotice(['google', 'facebook'])?.title).toBe('You sign in with Google and Facebook')
    expect(socialOnlyNotice(['facebook'])?.line).toContain('"Continue with Facebook"')
  })
})
