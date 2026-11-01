import { TZDate } from '@date-fns/tz'

// App-wide constants: company details, page links and navigation lists (one place, as in the sibling project).
// Company details are the same in every environment, so they are constants, not environment variables.

export const SITE_NAME = 'Turaco Ventures'
export const SITE_TAGLINE = 'Mountains are calling you'
export const SITE_DESCRIPTION =
  'Domestic tours across Pakistan: weekly group departures, custom trips, hotels and transport.'

/** The year in Pakistan time (Asia/Karachi), for the footer. Static pages take it at build time. */
export const CURRENT_YEAR = new TZDate(new Date(), 'Asia/Karachi').getFullYear()

export const WHATSAPP_NUMBER = '+92 305 3554532'
export const WHATSAPP_LINK = 'https://wa.me/923053554532'
export const PHONE_NUMBERS = [
  { display: '+92 305 3554532', link: 'tel:+923053554532' },
  { display: '+92 330 5978097', link: 'tel:+923305978097' },
]
export const OFFICE_ADDRESS = 'D17, Sir Syed Street, Iqbal Boulevard, Sector D, DHA Phase II, Islamabad, Pakistan'
export const FACEBOOK_LINK = 'https://www.facebook.com/turacoventures.pk'
export const INSTAGRAM_LINK = 'https://www.instagram.com/turacoventures.pk'

/** Logo files (DESIGN.md "Logo"): a new logo replaces these files under the same names. */
export const LOGO_LIGHT = '/brand/logo.png'
export const LOGO_ON_DARK = '/brand/logo-on-dark.png'
export const LOGO_ICON = '/brand/logo.ico'

export const HOME_PAGE_LINK = '/'
export const DESTINATIONS_PAGE_LINK = '/destinations'
export const TRIPS_PAGE_LINK = '/trips'
export const HOTELS_PAGE_LINK = '/hotels'
export const TRANSPORT_PAGE_LINK = '/transport'
export const ABOUT_PAGE_LINK = '/about'
export const CONTACT_PAGE_LINK = '/contact'
export const REQUEST_QUOTE_PAGE_LINK = '/request-quote'
export const PRIVACY_PAGE_LINK = '/privacy'
export const TERMS_PAGE_LINK = '/terms'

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

/** Routes whose page starts with a photo hero: the header sits transparent over it until the visitor scrolls. */
export const OVERLAY_HEADER_ROUTES: string[] = []
