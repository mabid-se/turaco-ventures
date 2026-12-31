// Readable ids in addresses (spec M9-02): `/admin/hotels/karim-hotel-skardu`, `/admin/leads/TV-2611-58`.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isUuid = (value: string) => UUID.test(value)

export const isSameAddress = (one: string, other: string) => one.toLowerCase() === other.toLowerCase()

/** "TV 2611.58" is `TV-2611-58` in an address: `src/proxy.ts` skips addresses with a dot (AC-1). */
export const leadAddress = ({ leadNumber }: { leadNumber: string }) => leadNumber.replace(/[ .]/g, '-')

/** `/admin/hotels/<id>` and `/account/bookings/<id>`: an item is never named before this part of the path. */
const FIRST_ITEM_PART = 3
/** The open request of `/admin/bookings`, a new quotation's lead, and the open plan of `/account/itineraries`. */
const ITEM_PARAMS = ['id', 'leadId', 'trip']

const decoded = (part: string) => {
  try {
    return decodeURIComponent(part)
  } catch {
    return part
  }
}

/** Puts `next` where the address in the browser names the item by one of `olds`, with no new page and no history entry. */
export function replaceInAddress(olds: string[], next: string) {
  const { pathname, search, hash } = window.location
  const names = (value: string | null) => value !== null && olds.some((old) => isSameAddress(old, value))

  const path = pathname
    .split('/')
    .map((part, index) => (index >= FIRST_ITEM_PART && names(decoded(part)) ? encodeURIComponent(next) : part))
    .join('/')
  const params = new URLSearchParams(search)
  const changed = ITEM_PARAMS.filter((name) => names(params.get(name)))
  changed.forEach((name) => params.set(name, next))
  const query = changed.length > 0 ? `?${params}` : search

  const url = `${path}${query}${hash}`
  if (url !== `${pathname}${search}${hash}`) window.history.replaceState(null, '', url)
}
