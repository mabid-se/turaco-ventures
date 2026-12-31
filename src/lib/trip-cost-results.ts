import { formatPKR } from '@/lib/format/formatPKR'
import { type CityFigures, type TripCost, type TripCostPreview, typed } from '@/lib/trip-costs'

/*
  What the API worked out (spec M9-01 AC-2, AC-4), for a saved version or a preview: its totals matched to the form's
  lines, and the words beside them. Nothing here adds up or multiplies.
*/

const counted = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString('en-US')} ${count === 1 ? one : many}`

type Basis = Pick<TripCost, 'days' | 'payingGuests' | 'vehicles' | 'kmPerLitre' | 'petrolPrice'>
type Result = Pick<TripCostPreview, 'people' | 'totalCost' | 'warnings' | 'lines'> & { cities: CityFigures[] }

/** "PKR 1,500 x 24 people x 3 days": the figures behind the API's total. */
function howCounted(line: Result['lines'][number], basis: Basis, people: number) {
  const price = formatPKR(line.price ?? 0)
  const vehicles = counted(basis.vehicles, 'vehicle')
  const persons = line.payingGuestsOnly
    ? counted(basis.payingGuests, 'paying guest')
    : counted(people, 'person', 'people')
  const km = `${typed(line.km)} km / ${typed(basis.kmPerLitre)} km a litre`
  return {
    per_day: `${price} x ${vehicles} x ${counted(basis.days, 'day')}`,
    fuel: `${km} x ${formatPKR(basis.petrolPrice)} x ${vehicles}`,
    fixed: 'Counted once',
    per_person_day: `${price} x ${persons} x ${counted(basis.days, 'day')}`,
    per_person_night: `${price} x ${persons} x ${counted(line.nights ?? 0, 'night')}`,
    per_unit: `${price} x ${typed(line.quantity)}`,
    per_person: `${price} x ${persons}`,
  }[line.type]
}

/** A saved version or a preview, its line totals by the key of the form's line. `keys` are in the order sent. */
export function pricedOf(result: Result, basis: Basis, keys: readonly string[]) {
  const lines: Record<string, { total: number; how: string } | undefined> = Object.fromEntries(
    result.lines.map((line, index) => [
      keys[index],
      { total: line.total, how: howCounted(line, basis, result.people) },
    ]),
  )
  const { totalCost, warnings, cities } = result
  return { totalCost, warnings, cities, sharedBy: counted(basis.payingGuests, 'paying guest'), lines }
}

export type PricedVersion = ReturnType<typeof pricedOf>

/** "3 days · 24 people: 21 paying, 3 staff". */
export const versionLine = ({ days, people, payingGuests, staff }: TripCost) =>
  `${counted(days, 'day')} · ${counted(people, 'person', 'people')}: ${payingGuests} paying, ${staff} staff`

export const daysLine = (days: number) => counted(days, 'day')
