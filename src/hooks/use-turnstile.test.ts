import { describe, expect, it } from 'vitest'

import { getTurnstileMode } from './use-turnstile'

describe('getTurnstileMode (spec M1-02 AC-9, Decision 3)', () => {
  it('renders the widget whenever a site key is set', () => {
    expect(getTurnstileMode('1x00000000000000000000AA', false)).toBe('widget')
    expect(getTurnstileMode('1x00000000000000000000AA', true)).toBe('widget')
  })

  it('skips the check without a site key outside a production build', () => {
    expect(getTurnstileMode(undefined, false)).toBe('skipped')
  })

  it('makes the form unavailable without a site key in a production build', () => {
    expect(getTurnstileMode(undefined, true)).toBe('unavailable')
  })
})
