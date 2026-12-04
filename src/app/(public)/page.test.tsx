import { render, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { env } from '@/env'
import { travelAgencyJsonLd } from '@/lib/json-ld'
import { DEFAULT_OG_IMAGE } from '@/lib/seo'
import { server } from '@/test/msw/server'
import { getAllJsonLd } from '@/test/render'

import HomePage, { metadata, revalidate } from './page'

describe('Home page (spec M1-01 AC-11)', () => {
  afterEach(() => server.events.removeAllListeners())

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

  it('revalidates the featured content every minute, so a saved change shows within a minute (spec M3-03 Q3 A)', () => {
    expect(revalidate).toBe(60)
  })

  // Spec M1-07 AC-8. The featured sections are async server components; their Suspense fallbacks render here and
  // the company block, outside them, renders at once.
  it('renders the TravelAgency on the home page', async () => {
    const requests = { started: 0, ended: 0 }
    server.events.on('request:start', () => void requests.started++)
    server.events.on('request:end', () => void requests.ended++)

    render(<HomePage />)

    expect(getAllJsonLd()).toEqual([travelAgencyJsonLd(env.NEXT_PUBLIC_SITE_URL)])
    // The featured sections fetch in the background, and React tries them more than once. The test waits until every
    // request has its answer and no new one starts for one check, so none outlives the test, where its late error log
    // breaks the run (EnvironmentTeardownError).
    let seen = 0
    await waitFor(() => {
      const quiet = requests.started > 0 && requests.ended === requests.started && requests.started === seen
      seen = requests.started
      expect(quiet).toBe(true)
    })
  })
})
