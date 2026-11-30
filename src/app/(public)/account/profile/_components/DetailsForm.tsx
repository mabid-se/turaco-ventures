'use client'

import DetailsFields from '@/app/(public)/account/profile/_components/DetailsFields'
import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { type DetailsStatus, useProfileForm } from '@/hooks/use-profile'
import type { components } from '@/lib/api/generated/schema'
import { Check, CircleCheck, LoaderCircle } from 'lucide-react'

type Me = components['schemas']['MeResponseDto']

/** The line next to Save (mockup m2-12 "Details" states). */
const STATUS_LINE: Record<DetailsStatus, string> = {
  unchanged: 'No changes yet',
  changed: 'You have unsaved changes',
  saving: 'Saving',
  saved: 'No changes yet',
}

/** Fades in, and shows at once with reduced motion (DESIGN.md "Motion": content swap). */
export const FADE_IN = 'transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none'

/** The amber Save: off until something changes; "Saving" with a spinner while the request runs (spec M2-07 AC-4). */
const SaveButton = ({ status }: { status: DetailsStatus }) => {
  if (status === 'saving') {
    return (
      <Button type="button" disabled aria-busy="true">
        <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
        Saving
      </Button>
    )
  }
  return (
    <Button type="submit" disabled={status !== 'changed'}>
      <Check aria-hidden="true" />
      Save
    </Button>
  )
}

type DetailsFormProps = { user: Me; onSaved: (user: Me) => void }

/**
 * The "Your details" card (spec M2-07 AC-3 to AC-6, AC-11; mockup m2-12): the fields, the change line and Save, the
 * failure alert, and "Details saved" in the card (Q1 A). Nothing warns on leaving with unsaved changes (Q2 A).
 */
const DetailsForm = ({ user, onSaved }: DetailsFormProps) => {
  const { form, status, isFailed, submit } = useProfileForm(user, onSaved)

  return (
    <section
      aria-labelledby="details-title"
      className={`rounded-2xl border bg-card text-card-foreground shadow-md ${FADE_IN}`}
    >
      <div className="border-b px-5 py-4 sm:px-6">
        <h2 id="details-title" className="font-sans text-lg font-semibold">
          Your details
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          We use them on your quotes and bookings, and to reach you on WhatsApp.
        </p>
      </div>
      <form noValidate onSubmit={submit} className="grid gap-5 p-5 sm:p-6">
        <DetailsFields form={form} />
        {isFailed && <FormAlert>We could not save your details. Check your connection and try again.</FormAlert>}
        <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-end">
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {STATUS_LINE[status]}
          </p>
          <SaveButton status={status} />
        </div>
      </form>
      {status === 'saved' && (
        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
          <div
            role="status"
            className={`flex items-center gap-3 rounded-xl border border-success/40 bg-success/10 p-4 ${FADE_IN}`}
          >
            <CircleCheck className="size-5 shrink-0 text-success" aria-hidden="true" />
            <p className="font-semibold">Details saved</p>
          </div>
        </div>
      )}
    </section>
  )
}

export default DetailsForm
