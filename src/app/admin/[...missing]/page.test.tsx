import { describe, expect, it } from 'vitest'

import MissingAdminPage, { metadata } from './page'

describe('unknown /admin address (spec M7-04 AC-3)', () => {
  it('calls notFound, so the admin 404 shows inside the admin shell', () => {
    expect(() => MissingAdminPage()).toThrow(expect.objectContaining({ digest: expect.stringContaining('404') }))
  })

  it('is titled "Page not found"', () => {
    expect(metadata.title).toBe('Page not found | Turaco Ventures')
  })
})
