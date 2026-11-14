import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { env } from '@/env'
import { travelAgencyJsonLd } from '@/lib/json-ld'
import { DEFAULT_OG_IMAGE } from '@/lib/seo'
import { getAllJsonLd } from '@/test/render'

import HomePage, { metadata, revalidate } from './page'

describe('Home page (spec M1-01 AC-11)', () => {
  it('exports the landing title, description and canonical URL', () => {
    // Spec M1-07 AC-11: the search title and description; AC-1, AC-2: the sharing card with the default image.
    expect(metadata.title).toBe('Turaco Ventures: Tours, Hotels and Transport Across Pakistan')
    expect(metadata.description).toBe(
      'Tour packages and group tours to Hunza, Skardu, Naran, Swat and Neelum for travellers from all over Pakistan, plus hotels and transport. Quote on WhatsApp.',
    )
    expect(metadata.alternates?.canonical).toBe('/')
    expect(metadata.openGraph).toMatchObject({ type: 'website', url: '/', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.robots).toBeUndefined()
  })

  it('revalidates the featured content every five minutes', () => {
    expect(revalidate).toBe(300)
  })

  // Spec M1-07 AC-8. The featured sections are async server components; their Suspense fallbacks render here and
  // the company block, outside them, renders at once.
  it('renders the TravelAgency on the home page', () => {
    render(<HomePage />)

    expect(getAllJsonLd()).toEqual([travelAgencyJsonLd(env.NEXT_PUBLIC_SITE_URL)])
  })
})
