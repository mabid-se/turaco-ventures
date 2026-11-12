// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { metadata } from './page'

describe('Contact page (spec M1-02 AC-2)', () => {
  it('exports the title, description and canonical URL', () => {
    expect(metadata.title).toBe('Contact us | Turaco Ventures')
    expect(metadata.description).toBe(
      'Contact Turaco Ventures on WhatsApp, by phone or with the contact form. Office in DHA Phase II, Islamabad, Pakistan.',
    )
    expect(metadata.alternates?.canonical).toBe('/contact')
    expect(metadata.robots).toBeUndefined()
  })
})
