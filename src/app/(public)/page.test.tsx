// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { metadata, revalidate } from './page'

describe('Home page (spec M1-01 AC-11)', () => {
  it('exports the landing title, description and canonical URL', () => {
    expect(metadata.title).toBe('Turaco Ventures | Group and custom trips across Pakistan')
    expect(metadata.description).toBe(
      'Weekly group departures from Islamabad to Naran, Neelum, Swat and Galyat, plus custom trips for schools, universities, families and companies. Get a quote on WhatsApp.',
    )
    expect(metadata.alternates?.canonical).toBe('/')
    expect(metadata.robots).toBeUndefined()
  })

  it('revalidates the featured content every five minutes', () => {
    expect(revalidate).toBe(300)
  })
})
