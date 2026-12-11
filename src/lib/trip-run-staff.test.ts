import { describe, expect, it } from 'vitest'

import { contentListQuery, contentListSearch, parseContentList } from '@/lib/content-list'
import { canChangeStaff, isOnTripRun, pickerPeople, staffNames, staffStack } from '@/lib/trip-run-staff'
import { TRIP_RUN_CHIPS } from '@/lib/trip-runs'
import { USMAN_ID } from '@/test/handlers/expenses'
import { DANISH, KAMRAN, NADIA, SARA, tripRun } from '@/test/handlers/trip-runs'

const person = (who: { id: string; name: string }, active = true) => ({ ...who, image: null, active })

describe('the Staff chip in the URL and the list query (spec M6-09 AC-7)', () => {
  const read = (search: string) => parseContentList(new URLSearchParams(search), TRIP_RUN_CHIPS, { range: true })

  it('keeps me, none and people, and drops anything else', () => {
    const state = read(`staff=me&staff=none&staff=${NADIA.id}&staff=bilal&staffMode=exclude`)

    expect(state.chips.staff).toEqual({ values: ['me', 'none', NADIA.id], mode: 'exclude' })
  })

  it('asks the API with staff and staffMode, and keeps them in the URL', () => {
    const state = read(`staff=me&staff=${KAMRAN.id}&staffMode=exclude`)

    expect(contentListQuery(state)).toMatchObject({ staff: ['me', KAMRAN.id], staffMode: 'exclude' })
    expect(contentListSearch(state)).toBe(`?staff=me&staff=${KAMRAN.id}&staffMode=exclude`)
  })
})

describe('who is on a run and who may change it (spec M6-09 AC-2)', () => {
  const run = tripRun()

  it('knows when the signed-in person is on the run', () => {
    expect(isOnTripRun(run, USMAN_ID)).toBe(true)
    expect(isOnTripRun(run, KAMRAN.id)).toBe(false)
  })

  it('lets the super admin change any run, and operations only a run they are on', () => {
    expect(canChangeStaff('super_admin', tripRun({ staff: [] }), 'ayesha')).toBe(true)
    expect(canChangeStaff('operations', run, USMAN_ID)).toBe(true)
    expect(canChangeStaff('operations', run, KAMRAN.id)).toBe(false)
  })

  it.each(['admin', 'sales', 'accounts', 'customer'] as const)('never lets %s change it', (role) => {
    expect(canChangeStaff(role, run, USMAN_ID)).toBe(false)
  })
})

describe('the people in the picker (spec M6-09 AC-3)', () => {
  it('lists the active operations people and anyone inactive still on the run, A to Z', () => {
    const options = [DANISH, KAMRAN, NADIA].map((who) => ({ ...who, image: null }))
    const run = tripRun({ staff: [person(NADIA), person(SARA, false)] })

    expect(pickerPeople(run, options).map((who) => `${who.name} ${who.active}`)).toEqual([
      'Danish Butt true',
      'Kamran Shah true',
      'Nadia Hussain true',
      'Sara Malik false',
    ])
  })
})

describe('the staff in a row or card (spec M6-09 AC-6)', () => {
  it('shows up to three people and counts the rest', () => {
    const staff = [DANISH, KAMRAN, NADIA, SARA].map((who) => person(who))

    expect(staffStack(staff).shown.map((who) => who.name)).toEqual(['Danish Butt', 'Kamran Shah', 'Nadia Hussain'])
    expect(staffStack(staff).more).toBe(1)
    expect(staffStack(staff.slice(0, 2)).more).toBe(0)
  })

  it('names everyone for screen readers, marking inactive people', () => {
    expect(staffNames([person(NADIA), person(SARA, false)])).toBe('Nadia Hussain, Sara Malik (inactive)')
  })
})
