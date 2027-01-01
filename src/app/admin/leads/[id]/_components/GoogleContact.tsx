'use client'

import { ExternalLink, RefreshCw, UserRoundCheck, UserRoundPlus } from 'lucide-react'
import { useId } from 'react'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { type GoogleContactCard, useGoogleContact } from '@/hooks/use-google-contact'
import type { LeadDetail } from '@/hooks/use-lead-detail'
import { displayPhone } from '@/lib/leads'

const FIELD_NAMES = { name: 'Name', phone: 'Phone', email: 'Email' } as const

type Press = { onPress: () => void; isPending: boolean }

const NotAdded = ({ onPress, isPending }: Press) => (
  <>
    <p className="text-sm text-muted-foreground">Not in Google Contacts yet</p>
    <Button type="button" variant="outline" disabled={isPending} onClick={onPress}>
      <UserRoundPlus aria-hidden="true" />
      {isPending ? 'Adding…' : 'Add to Google Contacts'}
    </Button>
  </>
)

/** The contact as Google has it now (AC-3). */
const Contact = ({ contact }: { contact: NonNullable<GoogleContactCard['contact']> }) => (
  <div className="flex items-start gap-3 rounded-xl border p-4">
    <UserRoundCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
    <div className="min-w-0 text-sm">
      <p className="text-muted-foreground">In Google Contacts</p>
      <p className="mt-1 text-base font-semibold wrap-break-word">{contact.name ?? 'No name'}</p>
      <ul className="text-muted-foreground">
        {[...new Set([...contact.phones, ...contact.emails])].map((line) => (
          <li key={line} className="break-all tabular-nums">
            {line}
          </li>
        ))}
      </ul>
    </div>
  </div>
)

const valueText = (field: keyof typeof FIELD_NAMES, value: string) => (field === 'phone' ? displayPhone(value) : value)

type DifferencesProps = Press & { differences: GoogleContactCard['differences'] }

/** Each field that differs with both values, and "Update contact" (AC-4, AC-5). */
const Differences = ({ differences, onPress, isPending }: DifferencesProps) => {
  const hintId = useId()
  return (
    <>
      <ul aria-label="Differences" className="grid gap-3">
        {differences.map(({ field, leadValue, googleValue }) => (
          <li key={field} className="rounded-xl bg-muted/50 p-3 text-sm">
            <p className="font-semibold">{FIELD_NAMES[field]}</p>
            <dl className="mt-1 grid gap-1">
              <div>
                <dt className="text-muted-foreground">This lead</dt>
                <dd className="break-all">{valueText(field, leadValue)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Google</dt>
                <dd className="break-all">{googleValue ?? 'None'}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
      <p id={hintId} className="text-sm text-muted-foreground">
        The name is replaced. A new phone or email is added beside the old ones.
      </p>
      <Button type="button" variant="outline" aria-describedby={hintId} disabled={isPending} onClick={onPress}>
        <RefreshCw aria-hidden="true" />
        {isPending ? 'Updating…' : 'Update contact'}
      </Button>
    </>
  )
}

/**
 * "Google Contacts" under Contact (spec M9-03): add the person, or see the contact, its differences and, for a super
 * admin, the link the API sends. No card when Google Contacts is not set up (AC-9).
 */
const GoogleContact = ({ lead }: { lead: LeadDetail }) => {
  const { card, add, update } = useGoogleContact(lead)
  const titleId = useId()
  const problem = add.error ?? update.error
  const data = card.data

  const onAdd = () => {
    update.reset()
    add.mutate(undefined, {
      onSuccess: ({ added }) => toast.success(added ? 'Added to Google Contacts' : 'Already in Google Contacts'),
    })
  }
  const onUpdate = () => {
    add.reset()
    update.mutate(undefined, { onSuccess: () => toast.success('Google contact updated') })
  }

  const body = () => {
    if (data?.status === 'not_added') return <NotAdded onPress={onAdd} isPending={add.isPending} />
    if (data?.contact) {
      return (
        <>
          <Contact contact={data.contact} />
          {data.differences.length > 0 && (
            <Differences differences={data.differences} onPress={onUpdate} isPending={update.isPending} />
          )}
          {data.openUrl && (
            <Button asChild variant="ghost">
              <a
                href={data.openUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open in Google Contacts (opens in a new tab)"
              >
                <ExternalLink aria-hidden="true" />
                Open in Google Contacts
              </a>
            </Button>
          )}
        </>
      )
    }
    if (card.error && !card.isFetching) {
      return (
        <>
          <FormAlert>{card.error.message}</FormAlert>
          <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => void card.refetch()}>
            Try again
          </Button>
        </>
      )
    }
    return <Skeleton role="status" aria-label="Loading the Google contact" className="h-20 rounded-xl" />
  }

  if (data?.status === 'off') return null
  return (
    <section
      aria-labelledby={titleId}
      className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
    >
      <h2 id={titleId} className="font-sans text-base font-semibold">
        Google Contacts
      </h2>
      <div className="mt-4 grid gap-3">
        {problem && <FormAlert>{problem.message}</FormAlert>}
        {body()}
      </div>
    </section>
  )
}

export default GoogleContact
