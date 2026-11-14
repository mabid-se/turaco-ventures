import type { z } from 'zod'

import {
  CALL_LINK,
  CONTACT_EMAIL,
  FACEBOOK_LINK,
  HOME_PAGE_LINK,
  INSTAGRAM_LINK,
  LOGO_LIGHT,
  OFFICE_STREET_ADDRESS,
  SITE_DESCRIPTION,
  SITE_NAME,
  TRIP_CATEGORY_ITEMS,
  destinationDetailLink,
  tripDetailLink,
} from '@/lib/constants'
import { buildTripDescription } from '@/lib/trips'
import type { schemas } from '@/types/schemas'

// schema.org structured data for search engines and AI (spec M1-07 AC-7, AC-8). Rendered by the shared JsonLd.

type TripDetail = z.infer<typeof schemas.PublicTripDetailDto>
type DestinationDetail = z.infer<typeof schemas.PublicDestinationDetailDto>

const absolute = (path: string, siteUrl: string) => new URL(path, siteUrl).toString()

/** The company, as the provider of every trip and on the home page (spec M1-07 AC-8). */
export function travelAgencyJsonLd(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: SITE_NAME,
    url: absolute(HOME_PAGE_LINK, siteUrl),
    logo: absolute(LOGO_LIGHT, siteUrl),
    description: SITE_DESCRIPTION,
    telephone: CALL_LINK.replace('tel:', ''),
    email: CONTACT_EMAIL,
    address: {
      '@type': 'PostalAddress',
      streetAddress: OFFICE_STREET_ADDRESS,
      addressLocality: 'Islamabad',
      addressCountry: 'PK',
    },
    sameAs: [FACEBOOK_LINK, INSTAGRAM_LINK],
  }
}

/** A trip as a schema.org TouristTrip; `offers` only when the trip shows its price (spec M1-07 AC-7). */
export function tripJsonLd(trip: TripDetail, siteUrl: string) {
  const url = absolute(tripDetailLink(trip.slug), siteUrl)
  const offers = trip.startingPrice !== null && {
    offers: {
      '@type': 'Offer',
      price: trip.startingPrice,
      priceCurrency: 'PKR',
      url,
      availability: 'https://schema.org/InStock',
    },
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: trip.title,
    description: buildTripDescription(trip),
    url,
    image: trip.images.map((image) => image.url),
    touristType: trip.categories.flatMap((category) =>
      TRIP_CATEGORY_ITEMS.filter((item) => item.value === category).map((item) => item.name),
    ),
    itinerary: {
      '@type': 'ItemList',
      itemListElement: trip.destinations.map((destination, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'TouristDestination',
          name: destination.name,
          url: absolute(destinationDetailLink(destination.slug), siteUrl),
        },
      })),
    },
    provider: { '@type': 'TravelAgency', name: SITE_NAME, url: absolute(HOME_PAGE_LINK, siteUrl) },
    ...offers,
  }
}

/** A destination as a schema.org TouristDestination; `geo` only with both coordinates (spec M1-07 AC-8). */
export function destinationJsonLd(destination: DestinationDetail, siteUrl: string) {
  const { latitude, longitude } = destination
  const geo = latitude !== null && longitude !== null && { geo: { '@type': 'GeoCoordinates', latitude, longitude } }
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: destination.name,
    description: destination.summary,
    url: absolute(destinationDetailLink(destination.slug), siteUrl),
    image: destination.images.map((image) => image.url),
    ...geo,
    includesAttraction: destination.attractions.map((attraction) => ({
      '@type': 'TouristAttraction',
      name: attraction.name,
    })),
  }
}

/** JSON for an ld+json script; every `<` becomes <, so text from the API cannot close the tag (AC-7). */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
