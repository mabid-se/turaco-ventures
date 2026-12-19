import type { components } from '@/lib/api/generated/schema'
import { isCreatedByValue } from '@/lib/content-list'
import { REGION_NAMES } from '@/lib/constants'

// The destinations panel (spec M3-03): the types, the list's chips, the season text and the page's lines, with the
// texts of the mockups `m3-07` and `m3-03`.

export type DestinationRow = components['schemas']['AdminDestinationListItemDto']
export type DestinationDetail = components['schemas']['AdminDestinationDetailDto']
export type DestinationRegion = DestinationDetail['region']
export type SeasonMonth = DestinationDetail['seasonMonths'][number]
export type Attraction = DestinationDetail['attractions'][number]

export const DESTINATION_STATUS_LABELS = { published: 'Published', draft: 'Draft', featured: 'Featured' } as const

/** The list's chips with the API's names (API M3-09): Region and Status, each with Include or Exclude (AC-2). */
export const DESTINATION_CHIPS = {
  region: Object.keys(REGION_NAMES) as DestinationRegion[],
  status: Object.keys(DESTINATION_STATUS_LABELS),
  createdBy: isCreatedByValue,
}

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const
const MONTH_SHORT = MONTH_NAMES.map((month) => month.slice(0, 3))

const runsOf = (indexes: number[]) =>
  indexes.reduce<[number, number][]>((runs, index) => {
    const last = runs.at(-1)
    if (last && index === last[1] + 1) last[1] = index
    else runs.push([index, index])
    return runs
  }, [])

/**
 * "May–Sep" from the best months, as API M3-02 builds `bestSeason`: runs of months, a run over the new year joined
 * ("Dec–Feb"), several runs with commas; no best month gives `null` (AC-6).
 */
export function bestSeasonText(months: readonly SeasonMonth[]): string | null {
  const best = months.flatMap((state, index) => (state === 'best' ? [index] : []))
  if (best.length === 0) return null
  const runs = runsOf(best)
  const first = runs[0]!
  const last = runs.at(-1)!
  if (runs.length > 1 && first[0] === 0 && last[1] === 11) {
    runs.shift()
    runs.pop()
    runs.unshift([last[0], first[1]])
  }
  return runs
    .map(([start, end]) => (start === end ? MONTH_SHORT[start] : `${MONTH_SHORT[start]}–${MONTH_SHORT[end]}`))
    .join(', ')
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

export const destinationCountLine = (total: number) => plural(total, 'destination', 'destinations')

const statusWord = (destination: Pick<DestinationDetail, 'isPublished'>) =>
  destination.isPublished ? 'Published' : 'Draft'

/** "Khyber Pakhtunkhwa · Published · best May–Sep": the Details summary (AC-11). */
export const destinationDetailsLine = (destination: DestinationDetail) =>
  [
    REGION_NAMES[destination.region],
    statusWord(destination),
    destination.bestSeason && `best ${destination.bestSeason}`,
  ]
    .filter(Boolean)
    .join(' · ')

/** "Published · May–Sep · 5 photos · 4 attractions": the closed At a glance card below 1280 px. */
export const destinationGlanceLine = (destination: DestinationDetail) =>
  [
    statusWord(destination),
    destination.bestSeason,
    plural(destination.images.length, 'photo', 'photos'),
    plural(destination.attractions.length, 'attraction', 'attractions'),
  ]
    .filter(Boolean)
    .join(' · ')

export const attractionsLine = (count: number) => plural(count, 'attraction', 'attractions')

/** "Ready for the website" in At a glance (AC-11): the captions line shows only once there are photos. */
export function readyChecks(destination: DestinationDetail) {
  const { images } = destination
  const captioned = images.filter((image) => image.caption).length
  const checks = [
    { label: 'Summary and description', done: Boolean(destination.summary && destination.description) },
    { label: 'Best season set', done: Boolean(destination.bestSeason) },
    { label: 'A cover photo', done: images.length > 0 },
  ]
  if (images.length === 0) return checks
  return [
    ...checks,
    { label: `Captions on every photo (${captioned} of ${images.length})`, done: captioned === images.length },
  ]
}
