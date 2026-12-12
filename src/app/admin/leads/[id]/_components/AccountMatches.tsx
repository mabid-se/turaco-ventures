'use client'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { type AccountMatch, useLeadAccountMatches, useLinkLead } from '@/hooks/use-lead-account-matches'
import type { LeadDetail } from '@/hooks/use-lead-detail'
import { ApiError } from '@/lib/api'
import { formatDate } from '@/lib/format/formatDate'
import { displayPhone } from '@/lib/leads'
import { initialsOf } from '@/lib/utils'
import { useState } from 'react'
import { toast } from 'sonner'

const CARD = 'rounded-2xl border bg-card p-5 text-card-foreground shadow-sm'
const MATCH_NAMES = { phone: 'Phone', email: 'Email' } as const
const FAILED = 'We could not reach the server. Please try again in a minute.'
const firstName = (name: string) => name.split(' ')[0] ?? name

const MatchRow = ({ match, onLink }: { match: AccountMatch; onLink: () => void }) => (
  <li className="rounded-xl border p-4">
    <div className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground"
      >
        {initialsOf(match.name)}
      </span>
      <span className="min-w-0 text-sm">
        <span className="block text-base font-semibold">{match.name}</span>
        <span className="block break-all text-muted-foreground">{match.email}</span>
        {match.phone && <span className="block text-muted-foreground tabular-nums">{displayPhone(match.phone)}</span>}
        <span className="block text-muted-foreground">Joined {formatDate(match.createdAt)}</span>
      </span>
    </div>
    <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
      Matches on
      {match.matchedOn.map((field) => (
        <StatusBadge key={field} tone="info" label={MATCH_NAMES[field]} />
      ))}
    </p>
    <Button type="button" variant="outline" size="sm" className="mt-3 w-full" onClick={onLink}>
      Link to this account
    </Button>
  </li>
)

/** Why a link was refused (spec M5-06b AC-6, error behavior), and what to ask again. */
const refusal = (error: unknown) => {
  const status = error instanceof ApiError ? error.status : 0
  if (status === 409) return { message: 'This lead is already linked to another account', reload: 'lead' } as const
  if (status === 422)
    return { message: "This account does not match the lead's phone or email", reload: 'matches' } as const
  if (status === 404 && error instanceof ApiError) return { message: error.message, reload: 'matches' } as const
  return { message: FAILED, reload: null }
}

/**
 * "Matching customer accounts" under Contact (spec M5-06b AC-2 to AC-6, mockup `m2-10` Account switch): the accounts
 * with the lead's phone or email, each with "Link to this account" and a confirm; or no match, loading and failed.
 */
const AccountMatches = ({ lead }: { lead: LeadDetail }) => {
  const matches = useLeadAccountMatches(lead.id)
  const { link, reloadLead, reloadMatches } = useLinkLead(lead.id)
  const [chosen, setChosen] = useState<AccountMatch | null>(null)
  const [error, setError] = useState<string>()

  const choose = (match: AccountMatch | null) => {
    setError(undefined)
    setChosen(match)
  }
  const confirm = () => {
    if (!chosen || link.isPending) return
    setError(undefined)
    link.mutate(chosen.id, {
      onSuccess: () => {
        toast.success(`Linked to ${chosen.name}'s account`, {
          description: 'The lead and its quotations now show under My quotes.',
        })
        setChosen(null)
      },
      onError: (failure) => {
        const { message, reload } = refusal(failure)
        setError(message)
        if (reload === 'lead') reloadLead()
        if (reload === 'matches') reloadMatches()
      },
    })
  }

  const body = () => {
    if (matches.isError) {
      return (
        <div className="mt-4 grid gap-3 text-sm">
          <p className="text-muted-foreground">We could not load matching accounts.</p>
          <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => void matches.refetch()}>
            Try again
          </Button>
        </div>
      )
    }
    if (!matches.data)
      return <Skeleton role="status" aria-label="Loading matching accounts" className="mt-4 h-28 rounded-xl" />
    if (matches.data.length === 0) {
      return (
        <p className="mt-4 text-sm text-muted-foreground">
          No customer account has this phone or email yet. If {firstName(lead.name)} signs up with them later, the
          account shows here.
        </p>
      )
    }
    return (
      <ul className="mt-4 grid gap-3">
        {matches.data.map((match) => (
          <MatchRow key={match.id} match={match} onLink={() => choose(match)} />
        ))}
      </ul>
    )
  }

  return (
    <section
      aria-labelledby="account-matches-title"
      className={`${CARD} transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0`}
    >
      <h2 id="account-matches-title" className="font-sans text-base font-semibold">
        Matching customer accounts
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Same phone or email as this lead. Linking moves the lead and its quotations to that account, so the customer
        sees them under My quotes.
      </p>
      {body()}
      {chosen && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && choose(null)}
          title={`Link this lead to ${chosen.name}?`}
          description={`${lead.leadNumber} and its quotations move to this account. ${firstName(chosen.name)} then sees the sent quotations under My quotes. Check it is the right person: there is no unlink.`}
          confirmLabel="Link account"
          pendingLabel="Linking…"
          isPending={link.isPending}
          error={error}
          onConfirm={confirm}
        >
          <p className="break-all text-muted-foreground">
            {[chosen.email, chosen.phone && displayPhone(chosen.phone)].filter(Boolean).join(' · ')}
          </p>
        </ConfirmDialog>
      )}
    </section>
  )
}

export default AccountMatches
