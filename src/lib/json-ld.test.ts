import { describe, expect, it } from 'vitest'

import { naranDetail } from '@/test/handlers/destinations'
import { naranTrip } from '@/test/handlers/trips'

import { destinationJsonLd, serializeJsonLd, travelAgencyJsonLd, tripJsonLd } from './json-ld'

const SITE = 'https://turacoventures.vercel.app'

describe('trip structured data (spec M1-07 AC-7)', () => {
  it('builds a TouristTrip with itinerary and provider', () => {
    const data = tripJsonLd(naranTrip, SITE)

    expect(data).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'TouristTrip',
      name: 'Naran, Kaghan & Babusar Top',
      url: `${SITE}/trips/naran-kaghan-babusar`,
      image: naranTrip.images.map((image) => image.url),
      touristType: ['Friends and solo', 'Families', 'Visitors from abroad'],
      itinerary: {
        '@type': 'ItemList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            item: {
              '@type': 'TouristDestination',
              name: 'Naran & Kaghan Valley',
              url: `${SITE}/destinations/naran-kaghan-valley`,
            },
          },
          {
            '@type': 'ListItem',
            position: 2,
            item: { '@type': 'TouristDestination', name: 'Babusar Pass', url: `${SITE}/destinations/babusar-pass` },
          },
        ],
      },
      provider: { '@type': 'TravelAgency', name: 'Turaco Ventures', url: `${SITE}/` },
    })
    expect(data.description).toMatch(/^3-day Naran, Kaghan & Babusar Top tour from Lahore/)
  })

  it('adds a PKR offer only when the price shows', () => {
    expect(tripJsonLd(naranTrip, SITE).offers).toEqual({
      '@type': 'Offer',
      price: 16500,
      priceCurrency: 'PKR',
      url: `${SITE}/trips/naran-kaghan-babusar`,
      availability: 'https://schema.org/InStock',
    })
    expect(tripJsonLd({ ...naranTrip, startingPrice: null }, SITE)).not.toHaveProperty('offers')
  })

  it('escapes < in API text', () => {
    const json = serializeJsonLd(tripJsonLd({ ...naranTrip, title: '</script><script>alert(1)</script>' }, SITE))

    expect(json).not.toContain('<')
    expect(json).toContain('\\u003c/script>')
    expect(JSON.parse(json).name).toBe('</script><script>alert(1)</script>')
  })
})

describe('destination and company structured data (spec M1-07 AC-8)', () => {
  it('builds a TouristDestination with attractions in order', () => {
    expect(destinationJsonLd(naranDetail, SITE)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'TouristDestination',
      name: 'Naran & Kaghan Valley',
      description: 'Glacier lakes, green meadows and the high road over Babusar Top.',
      url: `${SITE}/destinations/naran-kaghan-valley`,
      image: naranDetail.images.map((image) => image.url),
      geo: { '@type': 'GeoCoordinates', latitude: 34.9097, longitude: 73.6508 },
      includesAttraction: [
        { '@type': 'TouristAttraction', name: 'Saif-ul-Malook Lake' },
        { '@type': 'TouristAttraction', name: 'Babusar Top' },
      ],
    })
  })

  it('adds geo only with coordinates', () => {
    expect(destinationJsonLd({ ...naranDetail, latitude: null }, SITE)).not.toHaveProperty('geo')
    expect(destinationJsonLd({ ...naranDetail, longitude: null }, SITE)).not.toHaveProperty('geo')
  })

  it('builds the TravelAgency with the call number, email, address and social links', () => {
    expect(travelAgencyJsonLd(SITE)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'TravelAgency',
      name: 'Turaco Ventures',
      url: `${SITE}/`,
      logo: `${SITE}/brand/logo.png`,
      description:
        'Tours, hotels and transport across Pakistan: weekly group departures and custom trips for travellers from every city.',
      telephone: '+923305978097',
      email: 'turacoventures@gmail.com',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'D17, Sir Syed Street, Iqbal Boulevard, Sector D, DHA Phase II',
        addressLocality: 'Islamabad',
        addressCountry: 'PK',
      },
      sameAs: ['https://www.facebook.com/turacoventures.pk', 'https://www.instagram.com/turacoventures.pk'],
    })
  })
})
