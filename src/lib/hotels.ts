import type { components } from '@/lib/api/generated/schema'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'

// The hotels panel (spec M3-04): the types, the list's chips and the page's lines, with the texts of the mockups
// `m3-07` and `m3-04` (rooms design C).

export type HotelRow = components['schemas']['AdminHotelListItemDto']
export type HotelDetail = components['schemas']['AdminHotelDetailDto']
export type RoomType = HotelDetail['roomTypes'][number]
export type HotelRate = RoomType['rates'][number]

export const HOTEL_STATUS_LABELS = {
  published: 'Published',
  draft: 'Draft',
  price_shown: 'Price shown',
  price_hidden: 'Price hidden',
} as const

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** The list's chips with the API's names (API M3-09): Destination (any id) and Status, each with Include or Exclude. */
export const HOTEL_CHIPS = {
  destinationId: (value: string) => UUID.test(value),
  status: Object.keys(HOTEL_STATUS_LABELS),
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

export const hotelCountLine = (total: number) => plural(total, 'hotel', 'hotels')

export const starsText = (stars: number | null) => (stars === null ? 'No rating' : plural(stars, 'star', 'stars'))

const lowestOf = (rates: readonly HotelRate[]) =>
  rates.length === 0 ? null : Math.min(...rates.map((rate) => rate.pricePerNight))

/** The lowest nightly price of every rate (AC-10), from the API's rates; never saved. */
export const lowestRate = (hotel: Pick<HotelDetail, 'roomTypes'>) =>
  lowestOf(hotel.roomTypes.flatMap((type) => type.rates))

const fromLine = (price: number) => `from ${formatPKR(price)} a night`

/** "Up to 2 guests · from PKR 9,500 a night · 2 rates", or "Up to 2 guests · no rate yet" (AC-6, design C). */
export function roomTypeLine(roomType: RoomType) {
  const guests = `Up to ${plural(roomType.capacity, 'guest', 'guests')}`
  const lowest = lowestOf(roomType.rates)
  if (lowest === null) return `${guests} · no rate yet`
  return [guests, fromLine(lowest), plural(roomType.rates.length, 'rate', 'rates')].join(' · ')
}

/** "Always", or "June 1st, 2026 to August 31st, 2026". */
export const rateValidity = (rate: Pick<HotelRate, 'validFrom' | 'validTo'>) =>
  rate.validFrom && rate.validTo
    ? `${formatCalendarDate(rate.validFrom)} to ${formatCalendarDate(rate.validTo)}`
    : 'Always'

/** The line under a rate's price: when, the season, and the cost price for the super admin (decision 30). */
export const rateLine = (rate: HotelRate, showCost: boolean) =>
  [rateValidity(rate), rate.seasonLabel, showCost && rate.costPrice != null && `cost ${formatPKR(rate.costPrice)}`]
    .filter(Boolean)
    .join(' · ')

/** The "Rate saved" toast's line (AC-8). */
export function rateSavedLine(roomTypeName: string, rate: HotelRate) {
  const price = `${roomTypeName}: ${formatPKR(rate.pricePerNight)} a night`
  if (!rate.validFrom || !rate.validTo) return `${price}, always.`
  return `${price} from ${rateValidity(rate)}.`
}

const vendorPart = (hotel: HotelDetail) => hotel.vendor && `vendor ${hotel.vendor.code}`
const statusWord = (hotel: Pick<HotelDetail, 'isPublished'>) => (hotel.isPublished ? 'Published' : 'Draft')
const rateCount = (hotel: HotelDetail) => hotel.roomTypes.reduce((count, type) => count + type.rates.length, 0)

/** "Skardu · 3 stars · vendor TVN-001": under the hotel's name. */
export const hotelHeaderLine = (hotel: HotelDetail) =>
  [hotel.destination.name, starsText(hotel.starRating), vendorPart(hotel)].filter(Boolean).join(' · ')

/** "Skardu · 3 stars · vendor TVN-001 · Published": the Details summary. */
export const hotelDetailsLine = (hotel: HotelDetail) => `${hotelHeaderLine(hotel)} · ${statusWord(hotel)}`

/** "Published · from PKR 9,500 a night · 3 room types": the closed At a glance card below 1280 px. */
export function hotelGlanceLine(hotel: HotelDetail) {
  const lowest = lowestRate(hotel)
  return [
    statusWord(hotel),
    lowest !== null && fromLine(lowest),
    plural(hotel.roomTypes.length, 'room type', 'room types'),
  ]
    .filter(Boolean)
    .join(' · ')
}

/** "3 room types · 3 rates · from PKR 9,500 a night": the Room types and rates summary. */
export function roomsSummary(hotel: HotelDetail) {
  if (hotel.roomTypes.length === 0) return 'No room types yet'
  const lowest = lowestRate(hotel)
  return [
    plural(hotel.roomTypes.length, 'room type', 'room types'),
    plural(rateCount(hotel), 'rate', 'rates'),
    lowest !== null && fromLine(lowest),
  ]
    .filter(Boolean)
    .join(' · ')
}

/** "Rooms and rates" in At a glance: "3 room types · 3 rates · 2 photos". */
export const roomsAndPhotosLine = (hotel: HotelDetail) =>
  [
    plural(hotel.roomTypes.length, 'room type', 'room types'),
    plural(rateCount(hotel), 'rate', 'rates'),
    plural(hotel.images.length, 'photo', 'photos'),
  ].join(' · ')

/** What the hotel card shows (mockup "Shown on the website as"): the lowest price, or "Ask for price". */
export function websitePrice(hotel: HotelDetail) {
  const lowest = lowestRate(hotel)
  if (!hotel.isPricePublic || lowest === null) return 'Ask for price'
  return `From ${formatPKR(lowest)} a night`
}

const namesLine = (names: string[]) =>
  names.length === 1 ? `${names[0]} has none` : `${names.slice(0, -1).join(', ')} and ${names.at(-1)} have none`

/** "Ready for the website" in At a glance (AC-10), naming the room types without a rate. */
export function hotelReadyChecks(hotel: HotelDetail) {
  const missing = hotel.roomTypes.filter((type) => type.rates.length === 0).map((type) => type.name)
  const rooms =
    hotel.roomTypes.length === 0
      ? { label: 'A room type with a rate', done: false }
      : {
          label: ['Every room type has a rate', missing.length > 0 && `(${namesLine(missing)})`]
            .filter(Boolean)
            .join(' '),
          done: missing.length === 0,
        }
  return [
    { label: 'Address and destination', done: Boolean(hotel.address && hotel.destination) },
    { label: 'A cover photo', done: hotel.images.length > 0 },
    rooms,
  ]
}
