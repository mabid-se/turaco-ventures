import { describe, expect, it } from 'vitest'

import { isActiveLink } from './utils'

describe('isActiveLink', () => {
  it('marks the section for exact and nested paths and nothing on the home page', () => {
    expect(isActiveLink('/trips', '/trips')).toBe(true)
    expect(isActiveLink('/trips/naran-kaghan', '/trips')).toBe(true)
    expect(isActiveLink('/', '/trips')).toBe(false)
  })

  it('does not match a section that only shares a prefix', () => {
    expect(isActiveLink('/tripsearch', '/trips')).toBe(false)
    expect(isActiveLink('/hotels-near-me', '/hotels')).toBe(false)
  })
})
