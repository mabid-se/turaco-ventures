'use client'

import { Users } from 'lucide-react'
import { useState } from 'react'

import PersonAvatar from '@/app/_components/shared/PersonAvatar'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import type { Role } from '@/lib/auth'
import { canChangeStaff, type StaffMember } from '@/lib/trip-run-staff'
import type { TripRun } from '@/lib/trip-runs'

import StaffPicker from './StaffPicker'

/** The run's people A to Z, as the API sends them, or that nobody is on it (AC-1). */
const StaffList = ({ staff }: { staff: StaffMember[] }) => {
  if (staff.length === 0) return <p className="px-5 py-4 text-sm text-muted-foreground">Nobody is on this run yet</p>
  return (
    <ul aria-label="Staff on this trip run" className="grid gap-1 px-5 py-3">
      {staff.map((person) => (
        <li key={person.id} className="flex min-h-11 items-center gap-3">
          <PersonAvatar person={person} />
          <span className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="truncate font-semibold">{person.name}</span>
            {!person.active && <Badge variant="outline">Inactive</Badge>}
          </span>
        </li>
      ))}
    </ul>
  )
}

type TripRunStaffProps = {
  run: TripRun
  role: Role
  /** The signed-in person: operations change only a run they are on, and are warned before leaving it (AC-2, AC-5). */
  userId: string
}

/**
 * The run's Staff card beside Details (spec M6-09 AC-1, AC-2, Q4 A; mockup `m6-02`). The super admin, and operations
 * on the run, change who is on it.
 */
const TripRunStaff = ({ run, role, userId }: TripRunStaffProps) => {
  const [open, setOpen] = useState(false)
  return (
    <section aria-labelledby="trip-run-staff" className="rounded-2xl border bg-card text-card-foreground shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3">
        <h2 id="trip-run-staff" className="font-sans text-lg font-semibold">
          Staff
        </h2>
        {canChangeStaff(role, run, userId) && (
          <Button variant="outline" onClick={() => setOpen(true)}>
            <Users aria-hidden="true" />
            Change staff
          </Button>
        )}
      </div>
      <StaffList staff={run.staff} />
      <StaffPicker
        run={run}
        userId={userId}
        isOperations={role === 'operations'}
        open={open}
        onClose={() => setOpen(false)}
      />
    </section>
  )
}

export default TripRunStaff
