import { FileText, LayoutDashboard, type LucideIcon, Route, User } from 'lucide-react'

// The customer's account (milestone M5): page links, the account tabs and the words shared by its pages.
// Kept apart from constants.ts, which imports ACCOUNT_PAGE_LINK for the overlay header routes.

export const ACCOUNT_PAGE_LINK = '/account'
export const MY_QUOTES_PAGE_LINK = '/account/quotes'
export const MY_ITINERARIES_PAGE_LINK = '/account/itineraries'
export const MY_BOOKINGS_PAGE_LINK = '/account/bookings'
/** Every signed-in person's profile (spec M2-07); `@/lib/auth` re-exports it. */
export const PROFILE_PAGE_LINK = '/account/profile'

export const myQuoteLink = (id: string) => `${MY_QUOTES_PAGE_LINK}/${id}`
export const myBookingLink = (id: string) => `${MY_BOOKINGS_PAGE_LINK}/${id}`
/** One booked trip's plan (spec M5-03 Q1 A): a quotation can hold two trips, so the key has both parts. */
export const itineraryKey = (quotationId: string, tripSlug: string) => `${quotationId}-${tripSlug}`
export const myItineraryLink = (quotationId: string, tripSlug: string) =>
  `${MY_ITINERARIES_PAGE_LINK}?trip=${itineraryKey(quotationId, tripSlug)}`

/** A quotation's type in the customer's words (mockups m5-01, m5-02). */
export const QUOTE_TYPE_NAMES = { trip: 'Trip', hotel: 'Hotel', transport: 'Transport', custom: 'Custom' } as const

export type AccountNavItem = { name: string; link: string; icon: LucideIcon; menuName?: string }

/**
 * The customer's account pages (spec M5-01 AC-1, AC-2; M5-10 Q3 A), in tab order. A page joins the list in the slice
 * that builds it. `menuName` is the header account menu's word when it differs from the tab.
 */
export const ACCOUNT_NAV_ITEMS: AccountNavItem[] = [
  { name: 'Overview', menuName: 'My account', link: ACCOUNT_PAGE_LINK, icon: LayoutDashboard },
  { name: 'My quotes', link: MY_QUOTES_PAGE_LINK, icon: FileText },
  { name: 'My trips', link: MY_ITINERARIES_PAGE_LINK, icon: Route },
  { name: 'Profile', link: PROFILE_PAGE_LINK, icon: User },
]
