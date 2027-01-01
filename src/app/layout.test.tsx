import { describe, expect, it, vi } from 'vitest'

import { env } from '@/env'

import { THEME_SCRIPT } from '@/lib/content-security-policy'
import { renderToStaticMarkup } from 'react-dom/server'

import RootLayout, { metadata } from './layout'

// next/font only works inside the Next compiler; the test needs the metadata object, not the fonts.
vi.mock('next/font/google', () => ({
  Barlow: () => ({ variable: 'font-barlow' }),
  Fraunces: () => ({ variable: 'font-fraunces' }),
}))

vi.mock('@/app/_components/layout/VisitReporter', () => ({ default: () => null }))

describe('theme script (spec M9-08 AC-7)', () => {
  it('runs only our fixed script, which the strict rule knows; the one of next-themes is plain text', () => {
    const view = renderToStaticMarkup(<RootLayout>page</RootLayout>)
    const scripts = [...view.matchAll(/<script([^>]*)>(.*?)<\/script>/gs)]

    expect(
      scripts.filter(([, attributes]) => !attributes?.includes('type="text/plain"')).map((found) => found[2]),
    ).toEqual([THEME_SCRIPT])
  })
})

describe('root metadata', () => {
  it('names the site and points the browser at the brand icon, so /favicon.ico is not requested', () => {
    expect(metadata.title).toBe('Turaco Ventures')
    expect(metadata.icons).toEqual({ icon: '/brand/logo.ico' })
  })

  // Spec M6-07 AC-2: only /admin links the staff app manifest, so public pages, /login and /account never offer it.
  it('links no app manifest', () => {
    expect(metadata.manifest).toBeUndefined()
  })

  // Spec M1-07 AC-1: set once here, so every page's Open Graph URL and image become absolute.
  it('sets metadataBase once from NEXT_PUBLIC_SITE_URL', () => {
    expect(metadata.metadataBase).toEqual(new URL(env.NEXT_PUBLIC_SITE_URL))
    expect(metadata.description).toBe(
      'Tours, hotels and transport across Pakistan: weekly group departures and custom trips for travellers from every city.',
    )
  })
})
