import { describe, expect, it } from 'vitest'

import MissingAccountPage, { metadata } from './page'

// The built-once 404 page has no code for the strict rule, so its menu would not work there (spec M9-08 AC-1).
describe('unknown /account address (spec M9-08)', () => {
  it('calls notFound, so the 404 is built for this request', () => {
    expect(() => MissingAccountPage()).toThrow(expect.objectContaining({ digest: expect.stringContaining('404') }))
  })

  it('is titled "Page not found"', () => {
    expect(metadata.title).toBe('Page not found | Turaco Ventures')
  })
})
