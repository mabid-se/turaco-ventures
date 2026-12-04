import type { components, paths } from '@/lib/api/generated/schema'
import type { ChipFilter } from '@/lib/lead-inbox'

// The vendors panel (spec M3-02): the list's tab, search, chips and page in the URL with the API's names (API M3-09),
// and the texts of the mockups `m3-01` and `m3-02`.

export type VendorRow = components['schemas']['VendorListItemDto']
export type VendorDetail = components['schemas']['VendorDetailResponseDto']
export type VendorType = VendorDetail['types'][number]
export type CreateVendor = components['schemas']['CreateVendorDto']
export type VendorChanges = components['schemas']['UpdateVendorDto']
type VendorListQuery = NonNullable<paths['/api/v1/admin/vendors']['get']['parameters']['query']>

export type VendorTab = 'active' | 'archived'
export type VendorListState = {
  tab: VendorTab
  q: string
  type: ChipFilter<VendorType>
  /** Typed parts of a city name ("sk"), as API M3-09 Q1 C takes them. */
  city: ChipFilter
  page: number
}

export const VENDOR_PAGE_SIZE = 20

/** The API's fixed type order (API M3-01), with the mockup's names. */
export const VENDOR_TYPE_LABELS: Record<VendorType, string> = {
  hotel: 'Hotel',
  transport: 'Transport',
  guide: 'Guide',
  restaurant: 'Restaurant',
  campsite: 'Campsite',
  activity: 'Activity',
  porter: 'Porter',
  tour_operator: 'Tour operator',
  other: 'Other',
}
export const VENDOR_TYPES = Object.keys(VENDOR_TYPE_LABELS) as VendorType[]

/** The City chip's suggestions (Q2 A); any typed text is offered too. */
export const COMMON_VENDOR_CITIES = ['Skardu', 'Hunza', 'Gilgit', 'Naran', 'Swat', 'Murree', 'Islamabad', 'Chitral']

export const DEFAULT_VENDOR_LIST: VendorListState = {
  tab: 'active',
  q: '',
  type: { values: [], mode: 'include' },
  city: { values: [], mode: 'include' },
  page: 1,
}

const modeOf = (params: URLSearchParams, key: string) =>
  params.get(`${key}Mode`) === 'exclude' ? 'exclude' : 'include'
const unique = (values: string[]) => [...new Set(values)]

/** The list state from the URL; unknown or malformed values are dropped (spec M3-02 AC-5). */
export function parseVendorList(params: URLSearchParams): VendorListState {
  const page = Number(params.get('page'))
  const types = unique(params.getAll('type')).filter((value): value is VendorType => value in VENDOR_TYPE_LABELS)
  const cities = unique(params.getAll('city').map((city) => city.trim())).filter((city) => city && city.length <= 100)
  return {
    tab: params.get('tab') === 'archived' ? 'archived' : 'active',
    q: (params.get('q') ?? '').trim().slice(0, 100),
    type: { values: types, mode: modeOf(params, 'type') },
    city: { values: cities, mode: modeOf(params, 'city') },
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

const CHIP_KEYS = ['type', 'city'] as const

/** `?tab=archived&q=…`, with the defaults left out, so the plain link stays `/admin/vendors`. */
export function vendorListSearch(state: VendorListState): string {
  const params = new URLSearchParams()
  if (state.tab === 'archived') params.set('tab', 'archived')
  if (state.q) params.set('q', state.q)
  for (const key of CHIP_KEYS) {
    state[key].values.forEach((value) => params.append(key, value))
    if (state[key].mode === 'exclude' && state[key].values.length > 0) params.set(`${key}Mode`, 'exclude')
  }
  if (state.page > 1) params.set('page', String(state.page))
  const search = params.toString()
  return search && `?${search}`
}

/** The `listVendors` query: the page of 20, the search, each chip with its mode, and the Archived tab. */
export function vendorListQuery(state: VendorListState): VendorListQuery {
  const query: VendorListQuery = { page: state.page, pageSize: VENDOR_PAGE_SIZE }
  if (state.q) query.q = state.q
  if (state.type.values.length > 0) {
    query.type = state.type.values
    if (state.type.mode === 'exclude') query.typeMode = 'exclude'
  }
  if (state.city.values.length > 0) {
    query.city = state.city.values
    if (state.city.mode === 'exclude') query.cityMode = 'exclude'
  }
  if (state.tab === 'archived') query.archived = true
  return query
}

/** A search or a chip is set: "Clear filters" shows, and an empty list is "no match". */
export const isVendorFiltered = (state: VendorListState) =>
  vendorListSearch({ ...state, tab: 'active', page: 1 }) !== ''

export const clearedVendorList = (state: VendorListState): VendorListState => ({
  ...DEFAULT_VENDOR_LIST,
  tab: state.tab,
})

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

export const vendorCountLine = (total: number) => plural(total, 'vendor', 'vendors')

/** "1 hotel · 0 vehicles" (spec M3-02 AC-11). */
export const linkedLine = (vendor: Pick<VendorDetail, 'hotels' | 'vehicles'>) =>
  `${plural(vendor.hotels.length, 'hotel', 'hotels')} · ${plural(vendor.vehicles.length, 'vehicle', 'vehicles')}`

export const inTypeOrder = (types: readonly VendorType[]) => VENDOR_TYPES.filter((type) => types.includes(type))

/** "Hotel, Restaurant", in the API's type order. */
export const typesText = (types: readonly VendorType[]) =>
  inTypeOrder(types)
    .map((type) => VENDOR_TYPE_LABELS[type])
    .join(', ')

// Linking hotels and vehicles from the vendor page (spec M3-02b AC-1 to AC-5).

export type LinkKind = 'hotel' | 'vehicle'

/** A hotel or vehicle to link, with its destination or vehicle type as the place. */
export type LinkRow = { id: string; name: string; place: string; vendor: { id: string; name: string } | null }
export type LinkOption = { value: string; label: string; name: string; movesFrom: string | null }

/** The pick list: rows not linked to this vendor, "Name · Place", with "· now Other Vendor" when linked elsewhere. */
export const linkOptionsOf = (rows: readonly LinkRow[], vendorId: string): LinkOption[] =>
  rows
    .filter((row) => row.vendor?.id !== vendorId)
    .map((row) => {
      const movesFrom = row.vendor?.name ?? null
      const label = [row.name, row.place, movesFrom && `now ${movesFrom}`].filter(Boolean).join(' · ')
      return { value: row.id, label, name: row.name, movesFrom }
    })

/** The warning before a hotel or vehicle moves from another vendor (AC-3). */
export const moveWarning = (option: Pick<LinkOption, 'name' | 'movesFrom'>) =>
  `${option.name} is linked to ${option.movesFrom}. Linking moves it to this vendor.`
