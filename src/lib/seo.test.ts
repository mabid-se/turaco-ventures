import { readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { naranDetail } from '@/test/handlers/destinations'
import { naranTrip } from '@/test/handlers/trips'

import {
  DEFAULT_OG_IMAGE,
  PAGE_SEO,
  clampDescription,
  destinationDescription,
  destinationTitle,
  pageMetadata,
  tripTitle,
} from './seo'

const SITE = 'https://turacoventures.vercel.app'

/** The width and height of a baseline or progressive JPEG, read from its start-of-frame marker. */
function jpegSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(file)
  let offset = 2
  while (offset < bytes.length) {
    const marker = bytes[offset + 1]!
    if (marker >= 0xc0 && marker <= 0xc2) {
      return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) }
    }
    offset += 2 + bytes.readUInt16BE(offset + 2)
  }
  throw new Error('No frame marker')
}

describe('pageMetadata (spec M1-07 AC-1)', () => {
  it('builds title, description, canonical, Open Graph and Twitter from one call', () => {
    const metadata = pageMetadata({ title: 'Trips | Turaco Ventures', description: 'All trips.', path: '/trips' })

    expect(metadata).toEqual({
      title: 'Trips | Turaco Ventures',
      description: 'All trips.',
      alternates: { canonical: '/trips' },
      openGraph: {
        type: 'website',
        siteName: 'Turaco Ventures',
        locale: 'en_PK',
        title: 'Trips | Turaco Ventures',
        description: 'All trips.',
        url: '/trips',
        images: [DEFAULT_OG_IMAGE],
      },
      twitter: {
        card: 'summary_large_image',
        title: 'Trips | Turaco Ventures',
        description: 'All trips.',
        images: [DEFAULT_OG_IMAGE],
      },
    })
    expect(metadata.robots).toBeUndefined()
  })

  it('shares the given image instead of the default', () => {
    const image = { url: `${SITE}/images/web/trip-naran.jpg`, alt: 'Lake' }
    const metadata = pageMetadata({ title: 'T', description: 'D', path: '/trips/naran', image })

    expect(metadata.openGraph?.images).toEqual([image])
    expect(metadata.twitter?.images).toEqual([image])
  })
})

describe('default sharing image (spec M1-07 AC-2)', () => {
  it('default image is a 1200 x 630 JPEG under 300 KB with alt text', () => {
    const file = path.join(process.cwd(), 'public', DEFAULT_OG_IMAGE.url)

    expect(DEFAULT_OG_IMAGE).toEqual({
      url: '/images/og/turaco-default.jpg',
      width: 1200,
      height: 630,
      alt: 'Hunza Valley in the mountains of northern Pakistan, with Turaco Ventures',
    })
    expect(jpegSize(file)).toEqual({ width: 1200, height: 630 })
    expect(statSync(file).size).toBeLessThan(300 * 1024)
  })
})

describe('search titles and descriptions (spec M1-07 AC-11)', () => {
  it('keeps every fixed description between 120 and 160 characters', () => {
    for (const page of Object.values(PAGE_SEO)) {
      expect(page.description.length, page.path).toBeGreaterThanOrEqual(120)
      expect(page.description.length, page.path).toBeLessThanOrEqual(160)
      // The home, about and contact titles name the company inside the search words; the others end with it.
      const named = ['/', '/about', '/contact'].includes(page.path)
      expect(named || page.title.endsWith(' | Turaco Ventures'), page.path).toBe(true)
      expect(page.title, page.path).toContain('Turaco Ventures')
    }
  })

  it('builds the trip title with the days and the start city', () => {
    expect(tripTitle(naranTrip)).toBe('Naran, Kaghan & Babusar Top Tour, 3 Days from Lahore | Turaco Ventures')
  })

  it('names only the first departure city in the trip title (spec M1-08 AC-7)', () => {
    expect(tripTitle({ ...naranTrip, departureCities: ['Lahore', 'Islamabad'] })).toBe(
      'Naran, Kaghan & Babusar Top Tour, 3 Days from Lahore | Turaco Ventures',
    )
  })

  it('builds the trip title without a second Tour', () => {
    expect(tripTitle({ ...naranTrip, title: 'Skardu Family Tour', durationDays: 1 })).toBe(
      'Skardu Family Tour, 1 Day from Lahore | Turaco Ventures',
    )
    expect(tripTitle({ ...naranTrip, title: 'Hunza Honeymoon Trip' })).toBe(
      'Hunza Honeymoon Trip, 3 Days from Lahore | Turaco Ventures',
    )
  })

  it('builds the destination title and description', () => {
    expect(destinationTitle(naranDetail)).toBe('Naran & Kaghan Valley Tour Packages and Travel Guide | Turaco Ventures')
    expect(destinationDescription(naranDetail)).toBe(
      'Glacier lakes, green meadows and the high road over Babusar Top. Plan your Naran & Kaghan Valley trip: best time to visit, tour packages, hotels and transport.',
    )
  })

  it('adds a full stop after a summary without one', () => {
    expect(destinationDescription({ name: 'Hunza Valley', summary: 'Forts and apricot orchards' })).toBe(
      'Forts and apricot orchards. Plan your Hunza Valley trip: best time to visit, tour packages, hotels and transport.',
    )
  })

  it('cuts a long description at a whole word', () => {
    const text = `${'word '.repeat(31)}lastword and more`

    const cut = clampDescription(text)

    expect(cut.length).toBeLessThanOrEqual(160)
    expect(cut.endsWith('word')).toBe(true)
    expect(cut).not.toContain('...')
    expect(clampDescription('Short text.')).toBe('Short text.')
  })
})
