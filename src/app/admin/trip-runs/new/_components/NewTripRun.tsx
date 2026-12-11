'use client'

import { ArrowLeft, Compass, FileText, PenLine } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import { Button } from '@/app/_components/ui/button'
import TripRunFields from '@/app/admin/trip-runs/_components/TripRunFields'
import { useNewTripRunForm, useTripRunFill } from '@/hooks/use-trip-run-form'
import { TRIP_RUNS_PAGE_LINK, tripRunPageLink } from '@/lib/auth'
import type { TripRunSource } from '@/lib/trip-runs'

import { DeparturePicker, QuotationPicker } from './SourcePickers'

const SOURCES = [
  {
    value: 'quotation',
    label: 'An accepted quotation',
    line: 'Fills the details and links the customer.',
    icon: <FileText />,
  },
  { value: 'departure', label: 'A departure', line: 'A group on a scheduled date.', icon: <Compass /> },
  { value: 'scratch', label: 'From scratch', line: 'You type every detail.', icon: <PenLine /> },
]

/** The customer field's name and the start date's hint for each start (mockup `m6-01`). */
const WORDS: Record<TripRunSource, { customer: string; startHint?: string }> = {
  quotation: { customer: 'Customer name', startHint: 'From the quotation; the end follows the trip, Day 0 included.' },
  departure: { customer: 'Group name', startHint: 'From the departure; the end follows the trip, Day 0 included.' },
  scratch: { customer: 'Customer or group name' },
}

/**
 * "New trip run" (spec M6-01 AC-4 to AC-6, mockup `m6-01` `?view=new`): how the trip starts, the picker that fills the
 * details (Q1 A, Q2 A), then the details. Once created, the run's page opens with a toast.
 */
const NewTripRun = () => {
  const router = useRouter()
  const create = useNewTripRunForm((run) => {
    toast.success('Trip run created', { description: run.title })
    router.push(tripRunPageLink(run.id))
  })
  const fill = useTripRunFill(create.form)
  const words = WORDS[fill.source]

  return (
    <>
      <Link
        href={TRIP_RUNS_PAGE_LINK}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Trip runs
      </Link>
      <h1 className="mt-2 text-h2">New trip run</h1>
      <p className="mt-2 text-muted-foreground">
        Start from an accepted quotation or a departure to fill the details, or start from scratch.
      </p>
      <form
        noValidate
        aria-label="New trip run"
        onSubmit={create.submit}
        className="mt-6 grid max-w-3xl gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6"
      >
        <ChoiceField
          legend="How does this trip start?"
          variant="card"
          options={SOURCES}
          inputProps={create.form.register('source')}
        />
        <h2 className="border-t pt-5 font-sans text-lg font-semibold">Details</h2>
        {fill.source === 'quotation' && <QuotationPicker form={create.form} fill={fill} />}
        {fill.source === 'departure' && <DeparturePicker form={create.form} fill={fill} />}
        <TripRunFields form={create.form} customerLabel={words.customer} startHint={words.startHint} />
        {create.failure && <FormAlert>{create.failure}</FormAlert>}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
          <p className="mr-auto text-sm text-muted-foreground">
            The quotation, departure and trip cannot change after the run starts. It starts as Planned.
          </p>
          <Button asChild variant="ghost">
            <Link href={TRIP_RUNS_PAGE_LINK}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={create.isPending} aria-busy={create.isPending || undefined}>
            {create.isPending ? 'Creating…' : 'Create trip run'}
          </Button>
        </div>
      </form>
    </>
  )
}

export default NewTripRun
