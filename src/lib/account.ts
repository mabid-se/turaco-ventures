import { CalendarCheck, FileText, LayoutDashboard, type LucideIcon, Receipt, Route, Star, User } from 'lucide-react'

// The customer's account (milestone M5): page links, the account tabs and the words shared by its pages.
// Kept apart from constants.ts, which imports ACCOUNT_PAGE_LINK for the overlay header routes.

export const ACCOUNT_PAGE_LINK = '/account'
export const MY_QUOTES_PAGE_LINK = '/account/quotes'
export const MY_ITINERARIES_PAGE_LINK = '/account/itineraries'
export const MY_BOOKINGS_PAGE_LINK = '/account/bookings'
export const MY_PAYMENTS_PAGE_LINK = '/account/payments'
export const MY_REVIEWS_PAGE_LINK = '/account/reviews'
/** Every signed-in person's profile (spec M2-07); `@/lib/auth` re-exports it. */
export const PROFILE_PAGE_LINK = '/account/profile'

/** Addresses name a quotation or a request by its number, never the long id (spec M9-02 AC-1). */
export const myQuoteLink = (quote: { number: string }) => `${MY_QUOTES_PAGE_LINK}/${quote.number}`
export const myBookingLink = (request: { number: string }) => `${MY_BOOKINGS_PAGE_LINK}/${request.number}`
/** One booked trip's plan (spec M5-03 Q1 A): a quotation can hold two trips, so the key has both parts. */
type BookedTrip = { quotationNumber: string; trip: { slug: string } }
export const itineraryKey = ({ quotationNumber, trip }: BookedTrip) => `${quotationNumber}-${trip.slug}`
export const myItineraryLink = (booked: BookedTrip) => `${MY_ITINERARIES_PAGE_LINK}?trip=${itineraryKey(booked)}`

/** A quotation's type in the customer's words (mockups m5-01, m5-02). */
export const QUOTE_TYPE_NAMES = { trip: 'Trip', hotel: 'Hotel', transport: 'Transport', custom: 'Custom' } as const

/** How a payment was made, in the customer's words (spec M5-04 AC-3). */
export const PAYMENT_METHOD_NAMES = {
  cash: 'Cash',
  bank_transfer: 'Bank transfer',
  mobile_wallet: 'Mobile wallet',
  cheque: 'Cheque',
  other: 'Other',
} as const

/** A booking request's status badge (spec M5-05 AC-6, mockup `m5-04`). */
export const BOOKING_STATUS_BADGES = {
  pending: { label: 'Pending', tone: 'warning' },
  confirmed: { label: 'Confirmed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'secondary' },
} as const

export type BookingStatus = keyof typeof BOOKING_STATUS_BADGES
export const BOOKING_STATUSES = ['pending', 'confirmed', 'cancelled'] as const satisfies readonly BookingStatus[]

export type AccountNavItem = { name: string; link: string; icon: LucideIcon; menuName?: string }

/**
 * The customer's account pages (spec M5-01 AC-1, AC-2; M5-10 Q3 A), in tab order. A page joins the list in the slice
 * that builds it. `menuName` is the header account menu's word when it differs from the tab.
 */
export const ACCOUNT_NAV_ITEMS: AccountNavItem[] = [
  { name: 'Overview', menuName: 'My account', link: ACCOUNT_PAGE_LINK, icon: LayoutDashboard },
  { name: 'My quotes', link: MY_QUOTES_PAGE_LINK, icon: FileText },
  { name: 'My trips', link: MY_ITINERARIES_PAGE_LINK, icon: Route },
  { name: 'My bookings', link: MY_BOOKINGS_PAGE_LINK, icon: CalendarCheck },
  { name: 'My payments', link: MY_PAYMENTS_PAGE_LINK, icon: Receipt },
  { name: 'My reviews', link: MY_REVIEWS_PAGE_LINK, icon: Star },
  { name: 'Profile', link: PROFILE_PAGE_LINK, icon: User },
]
