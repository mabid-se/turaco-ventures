import { ACCOUNT_PAGE_LINK } from '@/lib/account'
import type { TripDates, TripSort } from '@/lib/trips'
import type { DestinationSort } from '@/lib/utils'
import type { schemas } from '@/types/schemas'
import { TZDate } from '@date-fns/tz'
import type { z } from 'zod'

// App-wide constants: company details, page links and navigation lists (one place, as in the sibling project).
// Company details are the same in every environment, so they are constants, not environment variables.

export const SITE_NAME = 'Turaco Ventures'

/**
 * The public settings browser code reads (spec M7-12 AC-3). `src/env.js` checks the same values at build time; reading
 * them here keeps its zod out of every page. Next.js writes `NEXT_PUBLIC_*` values into the browser code at build.
 */
export const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
export const PUBLIC_SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN || undefined
export const PUBLIC_VERCEL_ENV = process.env.NEXT_PUBLIC_VERCEL_ENV || undefined
export const SITE_TAGLINE = 'Mountains are calling you'
/** The installed staff app's name under its home screen icon (spec M6-07 AC-1). */
export const APP_SHORT_NAME = 'Turaco'
/** The site-wide description (footer, root metadata, company JSON-LD); "Pakistan" until international trips list (spec M1-07 A8). */
export const SITE_DESCRIPTION =
  'Tours, hotels and transport across Pakistan: weekly group departures and custom trips for travellers from every city.'

/** The year in Pakistan time (Asia/Karachi), for the footer. Static pages take it at build time. */
export const CURRENT_YEAR = new TZDate(new Date(), 'Asia/Karachi').getFullYear()

export const WHATSAPP_NUMBER = '+92 305 3554532'
export const WHATSAPP_LINK = 'https://wa.me/923053554532'

/** WhatsApp with the quotation's number in the message (spec M4-06 AC-4). */
export const quoteWhatsAppLink = (number: string) =>
  `${WHATSAPP_LINK}?text=${encodeURIComponent(`Assalam o Alaikum, about my quotation ${number}`)}`

/** WhatsApp about a booked trip, with its quotation number (spec M5-01 AC-5). */
export const tripWhatsAppLink = (quotationNumber: string) =>
  `${WHATSAPP_LINK}?text=${encodeURIComponent(`Assalam o Alaikum, about my trip ${quotationNumber}`)}`

/** Call number (owner, November 9th, 2026): +92 330 5978097 takes calls and WhatsApp. */
export const CALL_NUMBER = '+92 330 5978097'
export const CALL_LINK = 'tel:+923305978097'

export type ContactNumber = { label: string; display: string; link: string; kind: 'whatsapp' | 'call' }

/** +92 305 3554532 takes WhatsApp only, so it is never a tel: link (spec M1-01 AC-10). */
export const CONTACT_NUMBERS: ContactNumber[] = [
  { label: 'WhatsApp', display: WHATSAPP_NUMBER, link: WHATSAPP_LINK, kind: 'whatsapp' },
  { label: 'Call or WhatsApp', display: CALL_NUMBER, link: CALL_LINK, kind: 'call' },
]
/** The office street on its own, for the company's structured data (spec M1-07 AC-8). */
export const OFFICE_STREET_ADDRESS = 'D17, Sir Syed Street, Iqbal Boulevard, Sector D, DHA Phase II'
export const OFFICE_ADDRESS = `${OFFICE_STREET_ADDRESS}, Islamabad, Pakistan`
/** The company email for now (spec M1-07 Decision Q3); the domain email replaces it here only. */
export const CONTACT_EMAIL = 'turacoventures@gmail.com'
export const FACEBOOK_LINK = 'https://www.facebook.com/turacoventures.pk'
export const FACEBOOK_HANDLE = 'turacoventures.pk'
export const INSTAGRAM_LINK = 'https://www.instagram.com/turacoventures.pk'
export const INSTAGRAM_HANDLE = '@turacoventures.pk'

/** Logo files (DESIGN.md "Logo"): a new logo replaces these files under the same names. */
export const LOGO_LIGHT = '/brand/logo.png'
export const LOGO_ON_DARK = '/brand/logo-on-dark.png'
export const LOGO_ICON = '/brand/logo.ico'

export const HOME_PAGE_LINK = '/'
export const DESTINATIONS_PAGE_LINK = '/destinations'
export const TRIPS_PAGE_LINK = '/trips'
// The maintenance page (spec M7-04 AC-6, AC-7): the proxy shows it for every page with 503 and this Retry-After.
export const MAINTENANCE_PAGE_LINK = '/maintenance'
export const MAINTENANCE_RETRY_AFTER_SECONDS = 3600
export const HOTELS_PAGE_LINK = '/hotels'
export const TRANSPORT_PAGE_LINK = '/transport'
export const ABOUT_PAGE_LINK = '/about'
export const CONTACT_PAGE_LINK = '/contact'
export const REQUEST_QUOTE_PAGE_LINK = '/request-quote'
export const PRIVACY_PAGE_LINK = '/privacy'

export const TERMS_PAGE_LINK = '/terms'

export const tripDetailLink = (slug: string) => `${TRIPS_PAGE_LINK}/${slug}`
export const destinationDetailLink = (slug: string) => `${DESTINATIONS_PAGE_LINK}/${slug}`

/** A quote form link with prefill values, for example `need=trip&destination=<slug>` (spec M1-03; M1-06 reads them). */
export const quoteLink = (prefill: Record<string, string>) =>
  `${REQUEST_QUOTE_PAGE_LINK}?${new URLSearchParams(prefill).toString()}`
/** The hotels page filtered to one destination (spec M1-03 AC-9; M1-05 reads `destination`). */
export const hotelsForDestinationLink = (slug: string) => `${HOTELS_PAGE_LINK}?destination=${slug}`
/** Google Maps at a point (spec M1-03 AC-7); no map tiles or embeds in M1. */
export const googleMapsLink = (latitude: number, longitude: number) =>
  `https://www.google.com/maps/search/?api=1&query=${latitude}%2C${longitude}`

export type TripCategory = z.infer<typeof schemas.PublicTripListItemDto>['categories'][number]

export type TripCategoryItem = { value: TripCategory; name: string; line: string; link: string }

/**
 * The seven trip categories (owner, October 24th, 2026) with the landing tile line. Six open the trips list filtered by
 * the API value; "custom" is for leads only, so it opens the quote form (spec M1-01 AC-5).
 */
const tripCategory = (value: TripCategory, name: string, line: string): TripCategoryItem => ({
  value,
  name,
  line,
  link: `${TRIPS_PAGE_LINK}?category=${value}`,
})

export const TRIP_CATEGORY_ITEMS: TripCategoryItem[] = [
  tripCategory('students', 'Students', 'School, college and university trips'),
  tripCategory('families', 'Families', 'Family rooms, private transport, an easy pace'),
  tripCategory('honeymoon', 'Honeymoon', 'Private trips to quiet valleys'),
  tripCategory('friends_and_solo', 'Friends and solo', 'Join a weekly group departure'),
  tripCategory('corporate', 'Corporate teams', 'Retreats and offsites, fully arranged'),
  tripCategory('visitors_from_abroad', 'Visitors from abroad', 'Overseas Pakistanis and international guests'),
]

export const CUSTOM_TRIP_ITEM: TripCategoryItem = {
  value: 'custom',
  name: 'Custom trip',
  line: 'Your dates, your budget, your route. Tell us where you want to go and we plan the rest.',
  link: `${REQUEST_QUOTE_PAGE_LINK}?need=trip&category=custom`,
}

export type Region = z.infer<typeof schemas.PublicDestinationListItemDto>['region']

/** Full region names for the destinations list, its filter and the destination page (spec M1-03 AC-2). */
export const REGION_NAMES: Record<Region, string> = {
  gilgit_baltistan: 'Gilgit-Baltistan',
  khyber_pakhtunkhwa: 'Khyber Pakhtunkhwa',
  azad_kashmir: 'Azad Kashmir',
  punjab: 'Punjab',
}

/** Region names on cards (spec M1-01); the mockups use the short "KPK". */
export const REGION_LABELS: Record<Region, string> = { ...REGION_NAMES, khyber_pakhtunkhwa: 'KPK' }

export type VehicleType = z.infer<typeof schemas.PublicVehicleListItemDto>['type']

/**
 * Vehicle types in the transport filter's order (spec M1-05 AC-4, Decision Q3): the chip name and the name on the card
 * badge and in the quote dialog. A `van` is a "Hiace", as the mockup and most visitors call it.
 */
export const VEHICLE_TYPE_ITEMS: { value: VehicleType; chip: string; name: string }[] = [
  { value: 'car', chip: 'Cars', name: 'Car' },
  { value: 'jeep', chip: '4x4', name: '4x4' },
  { value: 'van', chip: 'Hiace', name: 'Hiace' },
  { value: 'coaster', chip: 'Coaster', name: 'Coaster' },
  { value: 'bus', chip: 'Bus', name: 'Bus' },
]

/** The room type value for "Let us choose": no room type is sent (spec M1-05 AC-7; API M1-08). */
export const ROOM_TYPE_ANY = 'any'

/** "What do you need?" on the quote form (spec M1-06 AC-3, mockup m1-08), as radio cards with a second line. */
export const QUOTE_NEED_ITEMS: { value: 'trip' | 'hotel' | 'transport'; name: string; line: string }[] = [
  { value: 'trip', name: 'A trip', line: 'Group or custom trip' },
  { value: 'hotel', name: 'A hotel', line: 'Rooms only' },
  { value: 'transport', name: 'Transport', line: 'A vehicle with a driver' },
]

/** The city value for "Other city": the visitor types it in "Which city?" (spec M1-06 Decision Q5). */
export const OTHER_CITY = 'other'

/**
 * The shared start and pickup cities (spec M1-06 Decision Q5): the quote form's "Starting from" and the transport
 * dialog's "Pickup city". Trips start from any city in Pakistan, so "Other city" asks for the name. Karachi has no
 * airport note: guests come by air, train or road.
 */
export const PICKUP_CITIES: { value: string; label: string }[] = [
  ...['Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Peshawar', 'Faisalabad', 'Multan', 'Quetta'].map((city) => ({
    value: city,
    label: city,
  })),
  { value: OTHER_CITY, label: 'Other city' },
]

/** "Hiace" for `van` (spec M1-05 AC-4). */
export const vehicleTypeName = (type: VehicleType) =>
  VEHICLE_TYPE_ITEMS.find((item) => item.value === type)?.name ?? type

/** The destinations list's "Sort by" choices (spec M1-03 Decision 3); `popularity` is the API's (staff) order. */
export const DESTINATION_SORT_OPTIONS: { value: DestinationSort; label: string }[] = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'price', label: 'Price: low to high' },
  { value: 'departure', label: 'Next departure' },
]

/** The trips list's "Sort by" choices (spec M1-04 Decision Q2); the API cannot sort by price (Decision Q1). */
export const TRIP_SORT_OPTIONS: { value: TripSort; label: string }[] = [
  { value: 'departure', label: 'Next departure' },
  { value: 'price', label: 'Price: low to high' },
  { value: 'popularity', label: 'Popularity' },
]

/** The trips list's "Dates" choices (spec M1-04 AC-3); a `both` trip shows under fixed and flexible dates. */
export const TRIP_DATE_OPTIONS: { value: TripDates | null; label: string }[] = [
  { value: null, label: 'All' },
  { value: 'scheduled', label: 'Fixed dates' },
  { value: 'flexible', label: 'Flexible dates' },
]

/** From this many trips the API filters and sorts the list; below it the page does (spec M1-04 Decision Q1). */
export const TRIPS_API_MODE_FROM = 100
/** Cards added per step of the infinite scroll when the page filters, and the API page size when the API does. */
export const TRIPS_SHOWN_PER_STEP = 12
export const TRIPS_API_PAGE_SIZE = 20

export type NavItem = { name: string; link: string }

export const MAIN_NAV_ITEMS: NavItem[] = [
  { name: 'Destinations', link: DESTINATIONS_PAGE_LINK },
  { name: 'Trips', link: TRIPS_PAGE_LINK },
  { name: 'Hotels', link: HOTELS_PAGE_LINK },
  { name: 'Transport', link: TRANSPORT_PAGE_LINK },
  { name: 'About', link: ABOUT_PAGE_LINK },
  { name: 'Contact', link: CONTACT_PAGE_LINK },
]

export const FOOTER_EXPLORE_ITEMS: NavItem[] = [
  { name: 'Destinations', link: DESTINATIONS_PAGE_LINK },
  { name: 'Trips', link: TRIPS_PAGE_LINK },
  { name: 'Hotels', link: HOTELS_PAGE_LINK },
  { name: 'Transport', link: TRANSPORT_PAGE_LINK },
]

export const FOOTER_COMPANY_ITEMS: NavItem[] = [
  { name: 'About us', link: ABOUT_PAGE_LINK },
  { name: 'Contact', link: CONTACT_PAGE_LINK },
  { name: 'Request a quote', link: REQUEST_QUOTE_PAGE_LINK },
]

export const FOOTER_LEGAL_ITEMS: NavItem[] = [
  { name: 'Privacy', link: PRIVACY_PAGE_LINK },
  { name: 'Terms', link: TERMS_PAGE_LINK },
]

export type HeroSlide = { src: string; alt: string; name: string; caption: string }

/**
 * The landing hero photos (spec M1-01 AC-3), in order. Placeholders until the owner's final photos replace the files;
 * adding, removing or reordering a photo is a change to this list only.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    src: '/images/web/hero-hunza-2830.jpg',
    alt: 'Snow-capped peaks above blossoming apricot trees in Hunza',
    name: 'Hunza Valley',
    caption: 'Hunza Valley, Gilgit-Baltistan',
  },
  {
    src: '/images/web/slide-naran.jpg',
    alt: 'Saif-ul-Malook Lake below snowy peaks near Naran',
    name: 'Saif-ul-Malook Lake',
    caption: 'Saif-ul-Malook Lake, Naran',
  },
  {
    src: '/images/web/slide-fairy-meadows.jpg',
    alt: 'Nanga Parbat reflected in a pond at Fairy Meadows',
    name: 'Fairy Meadows',
    caption: 'Fairy Meadows and Nanga Parbat',
  },
  {
    src: '/images/web/slide-valley.jpg',
    alt: 'A glacier river running through pine forest in Khyber Pakhtunkhwa',
    name: 'forest valley',
    caption: 'Forest valleys of Khyber Pakhtunkhwa',
  },
]

/** Routes whose page starts with a photo hero: the header sits transparent over it until the visitor scrolls. */
export const OVERLAY_HEADER_ROUTES: string[] = [
  HOME_PAGE_LINK,
  ABOUT_PAGE_LINK,
  CONTACT_PAGE_LINK,
  DESTINATIONS_PAGE_LINK,
  TRIPS_PAGE_LINK,
  HOTELS_PAGE_LINK,
  TRANSPORT_PAGE_LINK,
  REQUEST_QUOTE_PAGE_LINK,
  PRIVACY_PAGE_LINK,
  TERMS_PAGE_LINK,
  ACCOUNT_PAGE_LINK,
]
/** Route prefixes with a band on every page: each destination and trip page (spec M1-03 AC-10, M1-04 AC-9). */
export const OVERLAY_HEADER_PREFIXES: string[] = [
  `${DESTINATIONS_PAGE_LINK}/`,
  `${TRIPS_PAGE_LINK}/`,
  // The navy account band (mockups m5-01, m2-12; spec M5-01 AC-1).
  `${ACCOUNT_PAGE_LINK}/`,
]

/** Cloudflare Turnstile, rendered explicitly (spec M1-02 AC-9; API guide public-form-setup.md 5.5). */
export const TURNSTILE_SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
/** Cloudflare's dummy token: the API accepts it with an empty or test secret (guide 4.3 and 5.2; Decision 3). */
export const TURNSTILE_DUMMY_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX'
