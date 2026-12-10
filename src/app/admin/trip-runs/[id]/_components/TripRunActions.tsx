'use client'

import { Archive, ChevronDown, Pencil } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import { useArchiveTripRun, useUpdateTripRun } from '@/hooks/use-trip-runs'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { TRIP_RUNS_PAGE_LINK } from '@/lib/auth'
import { NEXT_STATUSES, TRIP_RUN_STATUS_ITEMS, type TripRun, type TripRunStatus } from '@/lib/trip-runs'

import EditTripRunDialog from './EditTripRunDialog'

type FinalStep = Extract<TripRunStatus, 'completed' | 'cancelled'>

/** Each step's menu item, and the confirm of the two final ones (mockup `m6-02`). */
const STEP_LABELS: Record<TripRunStatus, string> = {
  planned: 'Mark as planned',
  ongoing: 'Mark as ongoing',
  completed: 'Mark as completed',
  cancelled: 'Cancel trip run',
}
const FINAL_STEPS: Record<FinalStep, { title: string; description: string; keep: string; pending: string }> = {
  completed: {
    title: 'Mark this trip run as completed?',
    description: 'Completed is final: the status cannot change again. Expenses and payments stay on the run.',
    keep: 'Keep it ongoing',
    pending: 'Saving…',
  },
  cancelled: {
    title: 'Cancel this trip run?',
    description:
      'Cancelled is final: the status cannot change again. Expenses and payments already recorded stay on the run.',
    keep: 'Keep it',
    pending: 'Cancelling…',
  },
}
const isFinal = (status: TripRunStatus): status is FinalStep => status in FINAL_STEPS

/** "Change status" with only the allowed next steps (spec M6-01 AC-9); completing and cancelling ask first. */
const StatusSteps = ({ run }: { run: TripRun }) => {
  const update = useUpdateTripRun(run.id)
  const [confirming, setConfirming] = useState<FinalStep | null>(null)
  const steps = NEXT_STATUSES[run.status]

  const change = (status: TripRunStatus) =>
    update.mutate(
      { status },
      {
        onSuccess: () => {
          setConfirming(null)
          toast.success('Trip run updated', {
            description: `The status is now ${TRIP_RUN_STATUS_ITEMS[status].label}.`,
          })
        },
        onError: (error) => !confirming && toast.error(vendorFailureOf(error) ?? 'The status did not change.'),
      },
    )
  const pick = (status: TripRunStatus) => {
    update.reset()
    if (isFinal(status)) return setConfirming(status)
    change(status)
  }

  if (steps.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Completed and cancelled are final; the status cannot change again.
      </p>
    )
  }
  const words = confirming && { ...FINAL_STEPS[confirming], confirm: STEP_LABELS[confirming] }
  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" disabled={update.isPending}>
            Change status
            <ChevronDown aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 rounded-xl p-1.5">
          {steps.map((status) => (
            <DropdownMenuItem key={status} className="min-h-11 rounded-lg" onSelect={() => pick(status)}>
              {STEP_LABELS[status]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={Boolean(confirming)}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={words?.title ?? ''}
        description={words?.description ?? ''}
        confirmLabel={words?.confirm ?? ''}
        cancelLabel={words?.keep}
        pendingLabel={words?.pending}
        destructive={confirming === 'cancelled'}
        isPending={update.isPending}
        error={vendorFailureOf(update.error) ?? undefined}
        onConfirm={() => confirming && change(confirming)}
      >
        <p className="font-semibold">{run.title}</p>
      </ConfirmDialog>
    </>
  )
}

/** "Archive trip run" behind a confirm (spec M6-01 AC-10); on success the list opens with a toast. */
const ArchiveRun = ({ run }: { run: TripRun }) => {
  const router = useRouter()
  const archive = useArchiveTripRun(run.id)
  const [open, setOpen] = useState(false)

  const confirm = () =>
    archive.mutate(undefined, {
      onSuccess: () => {
        setOpen(false)
        toast.success('Trip run archived', { description: run.title })
        router.push(TRIP_RUNS_PAGE_LINK)
        archive.forget()
      },
    })

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          archive.reset()
          setOpen(true)
        }}
      >
        <Archive aria-hidden="true" />
        Archive
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Archive this trip run?"
        description="It leaves the trip runs list and the reports, and its page no longer opens. This cannot be undone."
        confirmLabel="Archive trip run"
        pendingLabel="Archiving…"
        cancelLabel="Keep trip run"
        destructive
        isPending={archive.isPending}
        error={vendorFailureOf(archive.error) ?? undefined}
        onConfirm={confirm}
      >
        <p className="font-semibold">{run.title}</p>
      </ConfirmDialog>
    </>
  )
}

/** The writers' actions on a run (spec M6-01 AC-8 to AC-10): Edit, Change status and Archive. */
const TripRunActions = ({ run }: { run: TripRun }) => {
  const [isEditing, setEditing] = useState(false)
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="outline" onClick={() => setEditing(true)}>
        <Pencil aria-hidden="true" />
        Edit
      </Button>
      <StatusSteps run={run} />
      <ArchiveRun run={run} />
      <EditTripRunDialog run={run} open={isEditing} onClose={() => setEditing(false)} />
    </div>
  )
}

export default TripRunActions
