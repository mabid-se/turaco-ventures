import type { components } from '@/lib/api/generated/schema'
import type { Role } from '@/lib/auth'
import type { TripRun } from '@/lib/trip-runs'

// The operations people on a trip run (spec M6-09, API M6-01b): the list chip's values, who may change the list, the
// picker's people and how a row shows them.

export type StaffMember = TripRun['staff'][number]
export type StaffOption = components['schemas']['TripRunStaffDto']

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** The Staff chip (AC-7): "Me", "Nobody" or a person's id, as the API's `staff` filter takes them. */
export const isStaffChipValue = (value: string) => value === 'me' || value === 'none' || UUID.test(value)

export const isOnTripRun = (run: Pick<TripRun, 'staff'>, userId: string) =>
  run.staff.some((person) => person.id === userId)

/** AC-2 (API M6-01b AC-4): the super admin changes any run, operations only a run it is on. */
export const canChangeStaff = (role: Role, run: Pick<TripRun, 'staff'>, userId: string) =>
  role === 'super_admin' || (role === 'operations' && isOnTripRun(run, userId))

/** AC-3: the active operations people, and anyone inactive still on the run (they may stay), A to Z. */
export function pickerPeople(run: Pick<TripRun, 'staff'>, options: StaffOption[]): StaffMember[] {
  const active = options.map((option) => ({ ...option, active: true }))
  const stayingInactive = run.staff.filter((person) => !person.active)
  return [...active, ...stayingInactive].sort((a, b) => a.name.localeCompare(b.name))
}

/** AC-6: the first three people, and how many more. */
export const staffStack = (staff: StaffMember[]) => ({ shown: staff.slice(0, 3), more: Math.max(staff.length - 3, 0) })

/** "Nadia Hussain, Sara Malik (inactive)", for screen readers. */
export const staffNames = (staff: StaffMember[]) =>
  staff.map((person) => (person.active ? person.name : `${person.name} (inactive)`)).join(', ')
