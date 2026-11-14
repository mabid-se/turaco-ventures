// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { DEFAULT_OG_IMAGE } from '@/lib/seo'

import { metadata } from './page'

describe('Contact page (spec M1-02 AC-2)', () => {
  it('exports the title, description and canonical URL', () => {
    // Spec M1-07 AC-11: the search title and description; AC-1, AC-2: the sharing card with the default image.
    expect(metadata.title).toBe('Contact Turaco Ventures: WhatsApp, Phone and Islamabad Office')
    expect(metadata.description).toBe(
      'Plan your trip with a real person: message Turaco Ventures on WhatsApp, call +92 330 5978097 or send a message. Office in DHA Phase II, Islamabad.',
    )
    expect(metadata.alternates?.canonical).toBe('/contact')
    expect(metadata.openGraph).toMatchObject({ type: 'website', url: '/contact', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.robots).toBeUndefined()
  })
})
