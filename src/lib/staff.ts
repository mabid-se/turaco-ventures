import type { components, paths } from '@/lib/api/generated/schema'
import { ROLE_LABELS, type StaffRole } from '@/lib/auth'
import { formatDate } from '@/lib/format/formatDate'
import type { ChipFilter } from '@/lib/lead-inbox'

// The staff page (spec M2-06): its tab, search, filters and page in the URL with the API's names, the role texts of
// the mockup `m2-11`, and the WhatsApp text of a new invite.

export type StaffMember = components['schemas']['StaffMemberResponseDto']
export type StaffInvite = components['schemas']['StaffInviteResponseDto']
export type CreatedInvite = components['schemas']['CreatedStaffInviteResponseDto']
export type StaffListQuery = NonNullable<paths['/api/v1/admin/staff']['get']['parameters']['query']>
export type StaffStatus = 'active' | 'deactivated'
export type StaffTab = 'staff' | 'invites'

export type StaffPageState = {
  tab: StaffTab
  q: string
  role: ChipFilter<StaffRole>
  status: ChipFilter<StaffStatus>
  page: number
}

/** The API's page size for both lists; the page has no rows-per-page choice (spec M2-06 Non-goals). */
export const STAFF_PAGE_SIZE = 20

export const DEFAULT_STAFF_PAGE: StaffPageState = {
  tab: 'staff',
  q: '',
  role: { values: [], mode: 'include' },
  status: { values: [], mode: 'include' },
  page: 1,
}

export const STAFF_STATUS_LABELS: Record<StaffStatus, string> = { active: 'Active', deactivated: 'Deactivated' }

const STAFF_ROLES: readonly StaffRole[] = ['super_admin', 'admin', 'sales', 'operations', 'accounts']

const ROLE_DESCRIPTIONS: Record<StaffRole, string> = {
  super_admin: 'Everything, including staff, the audit log and cost prices.',
  admin: 'Sees and assigns every lead; quotations and bookings; no staff management.',
  sales: 'Works the leads assigned to them and their quotations.',
  operations: 'Trips, hotels, transport, vendors and trip runs; no leads.',
  accounts: 'Payments, expenses and reports; no leads.',
}

export type RoleChoice = { value: StaffRole; label: string; description: string }

const choice = (value: StaffRole): RoleChoice => ({
  value,
  label: ROLE_LABELS[value],
  description: ROLE_DESCRIPTIONS[value],
})

/** "Change role" offers every staff role; an invite all but Super admin (Q4 A). */
export const CHANGE_ROLES: readonly RoleChoice[] = STAFF_ROLES.map(choice)
export const INVITE_ROLES: readonly RoleChoice[] = CHANGE_ROLES.slice(1)

/** The roles that can hold leads (API M2-10); the API unassigns their open leads when they move off them. */
const LEAD_ROLES: readonly StaffRole[] = ['super_admin', 'admin', 'sales']

/** True when a role change takes this person's open leads away, so the dialog warns (spec M2-06 UI states). */
export const movesOffLeads = (from: StaffRole, to: StaffRole) => LEAD_ROLES.includes(from) && !LEAD_ROLES.includes(to)

/** True for a role that can hold leads: the deactivate and reactivate dialogs then speak about leads. */
export const holdsLeads = (role: StaffRole) => LEAD_ROLES.includes(role)

function readChip<Value extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly Value[],
): ChipFilter<Value> {
  const values = [...new Set(params.getAll(key))].filter((value): value is Value => allowed.includes(value as Value))
  return { values, mode: params.get(`${key}Mode`) === 'exclude' ? 'exclude' : 'include' }
}

/** The page state from the URL; unknown or malformed values are dropped (spec M2-06 AC-4). */
export function parseStaffPage(params: URLSearchParams): StaffPageState {
  const page = Number(params.get('page'))
  return {
    tab: params.get('tab') === 'invites' ? 'invites' : 'staff',
    q: (params.get('q') ?? '').trim().slice(0, 100),
    role: readChip(params, 'role', STAFF_ROLES),
    status: readChip(params, 'status', ['active', 'deactivated'] as const),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

const CHIP_KEYS = ['role', 'status'] as const

/** `?tab=invites&q=…`, with the defaults left out, so the plain link stays `/admin/staff`. */
export function staffPageSearch(state: StaffPageState): string {
  const params = new URLSearchParams()
  if (state.tab === 'invites') params.set('tab', 'invites')
  if (state.q) params.set('q', state.q)
  for (const key of CHIP_KEYS) {
    state[key].values.forEach((value) => params.append(key, value))
    if (state[key].mode === 'exclude' && state[key].values.length > 0) params.set(`${key}Mode`, 'exclude')
  }
  if (state.page > 1) params.set('page', String(state.page))
  const search = params.toString()
  return search && `?${search}`
}

/** The `listStaff` query: the page of 20, the search and each chip with its mode (spec M2-06 AC-3). */
export function staffListQuery(state: StaffPageState): StaffListQuery {
  const query: StaffListQuery = { page: state.page, pageSize: STAFF_PAGE_SIZE }
  if (state.q) query.q = state.q
  if (state.role.values.length > 0) {
    query.role = state.role.values
    if (state.role.mode === 'exclude') query.roleMode = 'exclude'
  }
  if (state.status.values.length > 0) {
    query.status = state.status.values
    if (state.status.mode === 'exclude') query.statusMode = 'exclude'
  }
  return query
}

/** The `listStaffInvites` query: the URL's page on the Invites tab, page 1 for the tab badge otherwise. */
export const invitesListQuery = (state: StaffPageState) => ({
  page: state.tab === 'invites' ? state.page : 1,
  pageSize: STAFF_PAGE_SIZE,
})

/** A search or a chip is set: "Clear filters" shows, and an empty list is "no match". */
export const isStaffFiltered = (state: StaffPageState) => staffPageSearch({ ...state, tab: 'staff', page: 1 }) !== ''

export const clearedStaffPage = (state: StaffPageState): StaffPageState => ({ ...DEFAULT_STAFF_PAGE, tab: state.tab })

/** "8 people" and "2 invites waiting", whatever the filters (Q2 A). */
export const teamLine = (people: number, pending: number) => ({
  people: `${people} ${people === 1 ? 'person' : 'people'}`,
  invites: `${pending} ${pending === 1 ? 'invite' : 'invites'} waiting`,
})

type ShareableInvite = Pick<CreatedInvite, 'role' | 'expiresAt' | 'inviteUrl'>

/** The WhatsApp message for a new invite (Q3 A). */
export const inviteShareText = (invite: ShareableInvite) =>
  `Join Turaco Ventures as ${ROLE_LABELS[invite.role]}. Set up your account here: ${invite.inviteUrl} (works until ${formatDate(invite.expiresAt)})`

/** WhatsApp with the message and no number, so the super admin picks the chat (spec M2-06 Assumptions). */
export const inviteShareLink = (invite: ShareableInvite) =>
  `https://wa.me/?text=${encodeURIComponent(inviteShareText(invite))}`
