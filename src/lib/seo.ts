import type { Metadata } from 'next'
import type { z } from 'zod'

import {
  ABOUT_PAGE_LINK,
  CALL_NUMBER,
  CONTACT_PAGE_LINK,
  DESTINATIONS_PAGE_LINK,
  HOME_PAGE_LINK,
  HOTELS_PAGE_LINK,
  PRIVACY_PAGE_LINK,
  REQUEST_QUOTE_PAGE_LINK,
  SITE_NAME,
  TERMS_PAGE_LINK,
  TRANSPORT_PAGE_LINK,
  TRIPS_PAGE_LINK,
} from '@/lib/constants'
import { tourName } from '@/lib/trips'
import { clampDescription } from '@/lib/utils'
import type { schemas } from '@/types/schemas'

export { clampDescription }

type TripDetail = z.infer<typeof schemas.PublicTripDetailDto>
type DestinationDetail = z.infer<typeof schemas.PublicDestinationDetailDto>

/** A sharing image: the default one carries its size; an API photo has none (spec M1-07 AC-3). */
export type SeoImage = { url: string; width?: number; height?: number; alt: string }
export type PageSeo = { title: string; description: string; path: string }

/** The default sharing card, a 1200 x 630 JPEG under 300 KB so WhatsApp shows it (spec M1-07 AC-2). */
export const DEFAULT_OG_IMAGE = {
  url: '/images/og/turaco-default.jpg',
  width: 1200,
  height: 630,
  alt: 'Hunza Valley in the mountains of northern Pakistan, with Turaco Ventures',
}

/**
 * The search title and description of every fixed public page (spec M1-07 AC-11). Search words come first; each page
 * aims at a different search, so two pages never compete for the same words. The order is the sitemap order (AC-5).
 */
export const PAGE_SEO = {
  home: {
    title: 'Turaco Ventures: Tours, Hotels and Transport Across Pakistan',
    description:
      'Tour packages and group tours to Hunza, Skardu, Naran, Swat and Neelum for travellers from all over Pakistan, plus hotels and transport. Quote on WhatsApp.',
    path: HOME_PAGE_LINK,
  },
  about: {
    title: 'About Turaco Ventures: Tour Operator in Islamabad, Pakistan',
    description:
      'Turaco Ventures is a tour operator in Islamabad that plans group tours, custom trips, hotels and transport across Pakistan for travellers from every city.',
    path: ABOUT_PAGE_LINK,
  },
  contact: {
    title: 'Contact Turaco Ventures: WhatsApp, Phone and Islamabad Office',
    description: `Plan your trip with a real person: message Turaco Ventures on WhatsApp, call ${CALL_NUMBER} or send a message. Office in DHA Phase II, Islamabad.`,
    path: CONTACT_PAGE_LINK,
  },
  destinations: {
    title: 'Best Places to Visit in Pakistan | Turaco Ventures',
    description:
      'Hunza, Skardu, Naran, Swat, Neelum, Kumrat and more: best time to visit, tour packages, hotels and transport for each place. Free quote on WhatsApp.',
    path: DESTINATIONS_PAGE_LINK,
  },
  trips: {
    title: 'Pakistan Tour Packages and Group Tours | Turaco Ventures',
    description:
      'Weekly group tours and custom tour packages across Pakistan for families, couples, friends, students, companies and visitors from abroad. Prices in PKR.',
    path: TRIPS_PAGE_LINK,
  },
  hotels: {
    title: 'Hotels in Hunza, Skardu, Naran and Swat | Turaco Ventures',
    description:
      'Book hotels in Hunza, Skardu, Naran, Swat and Neelum: family rooms, cottages and lake-view huts. Rates per night in PKR and a free quote on WhatsApp.',
    path: HOTELS_PAGE_LINK,
  },
  transport: {
    title: 'Car Rental with Driver in Pakistan | Turaco Ventures',
    description:
      'Rent a car, 4x4, Hiace, Coaster or bus with a driver who knows the mountain roads, from any city in Pakistan. Day rates in PKR and a free quote on WhatsApp.',
    path: TRANSPORT_PAGE_LINK,
  },
  requestQuote: {
    title: 'Get a Free Tour Quote in PKR | Turaco Ventures',
    description:
      'Tell us your trip, hotel or transport plans and get a free quote in PKR on WhatsApp or by phone. Two minutes, no account, no payment.',
    path: REQUEST_QUOTE_PAGE_LINK,
  },
  privacy: {
    title: 'Privacy Policy | Turaco Ventures',
    description:
      'How Turaco Ventures collects, uses and protects details you send with a quote request, a message or your account, and how to ask us to change or delete them.',
    path: PRIVACY_PAGE_LINK,
  },
  terms: {
    title: 'Terms and Conditions | Turaco Ventures',
    description:
      "The terms for quotes and bookings with Turaco Ventures: payment, cancellations, changes to a trip, travellers' duties and our responsibility.",
    path: TERMS_PAGE_LINK,
  },
} satisfies Record<string, PageSeo>

/**
 * A public page's metadata (spec M1-07 AC-1): title, description, canonical URL, Open Graph and Twitter card.
 * `metadataBase` in the root layout makes the relative URLs absolute; no `robots`, so the page is indexable.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
}: PageSeo & { image?: SeoImage }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_PK',
      title,
      description,
      url: path,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

/** The first API photo with its caption (or the item's name) as alt, or the default card (spec M1-07 AC-3). */
export function shareImage(images: readonly { url: string; caption?: string | null }[], name: string): SeoImage {
  const [first] = images
  return first ? { url: first.url, alt: first.caption ?? name } : DEFAULT_OG_IMAGE
}

/** "Naran Tour, 3 Days from Lahore | Turaco Ventures" (spec M1-07 AC-11). */
export function tripTitle(trip: Pick<TripDetail, 'title' | 'durationDays' | 'departureCities'>): string {
  const days = trip.durationDays === 1 ? '1 Day' : `${trip.durationDays} Days`
  return `${tourName(trip.title, 'Tour')}, ${days} from ${trip.departureCities[0]} | ${SITE_NAME}`
}

export function destinationTitle(destination: Pick<DestinationDetail, 'name'>): string {
  return `${destination.name} Tour Packages and Travel Guide | ${SITE_NAME}`
}

export function destinationDescription(destination: Pick<DestinationDetail, 'name' | 'summary'>): string {
  const summary = destination.summary.trim()
  const sentence = /[.!?]$/.test(summary) ? summary : `${summary}.`
  return clampDescription(
    `${sentence} Plan your ${destination.name} trip: best time to visit, tour packages, hotels and transport.`,
  )
}
