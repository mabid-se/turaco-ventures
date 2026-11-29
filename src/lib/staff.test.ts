import { describe, expect, it } from 'vitest'

import {
  CHANGE_ROLES,
  clearedStaffPage,
  DEFAULT_STAFF_PAGE,
  INVITE_ROLES,
  inviteShareLink,
  inviteShareText,
  invitesListQuery,
  isStaffFiltered,
  movesOffLeads,
  parseStaffPage,
  staffListQuery,
  staffPageSearch,
  type StaffPageState,
  teamLine,
} from './staff'

const params = (search: string) => new URLSearchParams(search)

describe('the staff page in the URL (spec M2-06 AC-4)', () => {
  it('starts on the Staff tab, page 1, with no search or filters', () => {
    expect(parseStaffPage(params(''))).toEqual(DEFAULT_STAFF_PAGE)
    expect(staffPageSearch(DEFAULT_STAFF_PAGE)).toBe('')
  })

  it('reads the tab, search, both chips with their modes and the page', () => {
    const state = parseStaffPage(
      params('tab=invites&q=ayesha&role=sales&role=admin&roleMode=exclude&status=deactivated&page=2'),
    )

    expect(state).toEqual({
      tab: 'invites',
      q: 'ayesha',
      role: { values: ['sales', 'admin'], mode: 'exclude' },
      status: { values: ['deactivated'], mode: 'include' },
      page: 2,
    })
  })

  it('drops unknown or malformed values', () => {
    const state = parseStaffPage(params('tab=archive&role=customer&role=sales&status=gone&statusMode=maybe&page=-3'))

    expect(state).toEqual({ ...DEFAULT_STAFF_PAGE, role: { values: ['sales'], mode: 'include' } })
  })

  it('writes the state back with the defaults left out, so it reads back the same', () => {
    const state: StaffPageState = {
      tab: 'invites',
      q: 'bilal',
      role: { values: ['operations'], mode: 'exclude' },
      status: { values: [], mode: 'include' },
      page: 3,
    }

    expect(staffPageSearch(state)).toBe('?tab=invites&q=bilal&role=operations&roleMode=exclude&page=3')
    expect(parseStaffPage(params(staffPageSearch(state).slice(1)))).toEqual(state)
  })
})

describe('the API queries (spec M2-06 AC-3, API contract)', () => {
  it('asks listStaff for the page of 20 with every chip value and its mode', () => {
    const state = parseStaffPage(params('q=khan&role=sales&role=admin&status=active&statusMode=exclude&page=2'))

    expect(staffListQuery(state)).toEqual({
      page: 2,
      pageSize: 20,
      q: 'khan',
      role: ['sales', 'admin'],
      status: ['active'],
      statusMode: 'exclude',
    })
  })

  it('asks for the invites page only on the Invites tab, page 1 otherwise', () => {
    expect(invitesListQuery(parseStaffPage(params('tab=invites&page=2')))).toEqual({ page: 2, pageSize: 20 })
    expect(invitesListQuery(parseStaffPage(params('page=2')))).toEqual({ page: 1, pageSize: 20 })
  })

  it('knows when the list is filtered and clears it on the same tab', () => {
    const filtered = parseStaffPage(params('tab=staff&q=x&role=sales&page=2'))

    expect(isStaffFiltered(DEFAULT_STAFF_PAGE)).toBe(false)
    expect(isStaffFiltered(filtered)).toBe(true)
    expect(isStaffFiltered({ ...DEFAULT_STAFF_PAGE, page: 4 })).toBe(false)
    expect(clearedStaffPage({ ...filtered, tab: 'invites' })).toEqual({ ...DEFAULT_STAFF_PAGE, tab: 'invites' })
  })
})

describe('roles (spec M2-06 UI states, Q4 A)', () => {
  it('invites four roles and changes to five', () => {
    expect(INVITE_ROLES.map((role) => role.label)).toEqual(['Admin', 'Sales', 'Operations', 'Accounts'])
    expect(CHANGE_ROLES.map((role) => role.label)).toEqual(['Super admin', 'Admin', 'Sales', 'Operations', 'Accounts'])
    expect(CHANGE_ROLES[0]!.description).toBe('Everything, including staff, the audit log and cost prices.')
    expect(INVITE_ROLES[1]!.description).toBe('Works the leads assigned to them and their quotations.')
  })

  it('warns only when someone who holds leads moves to Operations or Accounts', () => {
    expect(movesOffLeads('sales', 'operations')).toBe(true)
    expect(movesOffLeads('admin', 'accounts')).toBe(true)
    expect(movesOffLeads('super_admin', 'operations')).toBe(true)
    expect(movesOffLeads('sales', 'admin')).toBe(false)
    expect(movesOffLeads('operations', 'accounts')).toBe(false)
  })
})

describe('the header line (spec M2-06 UI states, Q2 A)', () => {
  it('counts people and the pending invites', () => {
    expect(teamLine(8, 2)).toEqual({ people: '8 people', invites: '2 invites waiting' })
    expect(teamLine(1, 1)).toEqual({ people: '1 person', invites: '1 invite waiting' })
  })
})

describe('sharing the invite on WhatsApp (spec M2-06 AC-7, Q3 A)', () => {
  const invite = {
    role: 'sales',
    expiresAt: '2026-12-03T09:30:00.000Z',
    inviteUrl: 'https://turacoventures.vercel.app/accept-invite?token=abc',
  } as const

  it('names the role, the link and the last day', () => {
    expect(inviteShareText(invite)).toBe(
      'Join Turaco Ventures as Sales. Set up your account here: https://turacoventures.vercel.app/accept-invite?token=abc (works until December 3rd, 2026)',
    )
  })

  it('opens WhatsApp with that text and no number, so the super admin picks the chat', () => {
    const link = new URL(inviteShareLink(invite))

    expect(`${link.origin}${link.pathname}`).toBe('https://wa.me/')
    expect(link.searchParams.get('text')).toBe(inviteShareText(invite))
  })
})
