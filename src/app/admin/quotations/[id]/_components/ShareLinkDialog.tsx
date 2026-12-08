'use client'

import { CircleAlert, Copy, Link2, RefreshCw } from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/app/_components/ui/dialog'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import { useCreateShareLink } from '@/hooks/use-quotation-share'
import { ApiError } from '@/lib/api'
import type { QuotationDetail } from '@/lib/quotation-builder'
import { SHEET_DIALOG } from '@/lib/utils'

const UNREACHABLE = 'We could not reach the server. Please try again in a minute.'
export const NOT_FOUND = {
  title: 'Quotation not found',
  line: 'It may be on a lead that is not yours, or the link is wrong.',
}

/** A 403 and a failure are told in the dialog (AC-7, Error behavior); a 404 in a toast; a 401 goes to sign in. */
const failureOf = (error: Error | null) => {
  if (!error || (error instanceof ApiError && (error.isUnauthorized || error.status === 404))) return null
  if (error instanceof ApiError && error.isForbidden) return { title: 'Your role cannot share links.', line: '' }
  return { title: 'We could not make the link', line: UNREACHABLE }
}

type Props = { quotation: QuotationDetail; open: boolean; onOpenChange: (open: boolean) => void }

/**
 * "Share link" (spec M4-04 AC-4 to AC-7, mockup `m4-03` round 4): create the customer's link, copy it, or make a new one
 * after a warning, because the old link stops working at once (API M4-06 Q3 A).
 */
const ShareLinkDialog = ({ quotation, open, onOpenChange }: Props) => {
  const create = useCreateShareLink(quotation.id)
  const [replacing, setReplacing] = useState(false)
  const linkId = useId()
  const link = create.data?.shareUrl ?? quotation.shareUrl
  const name = quotation.lead.name
  const failure = failureOf(create.error)

  const make = () =>
    create.mutate(undefined, {
      onSuccess: () => {
        if (link)
          toast.success('New link ready', { description: `The old link no longer works. Send this one to ${name}.` })
        setReplacing(false)
      },
      onError: (error) => {
        if (error instanceof ApiError && error.status === 404)
          toast.error(NOT_FOUND.title, { description: NOT_FOUND.line })
      },
    })
  const copy = async () => {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      toast.success('Link copied')
    } catch {
      // The link stays in the box, where it can be selected and copied by hand.
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={SHEET_DIALOG}>
        <div>
          <DialogTitle className="text-h3">Share link</DialogTitle>
          <DialogDescription className="mt-1 text-muted-foreground">{`${quotation.number} for ${name}`}</DialogDescription>
        </div>
        {link && (
          <div className="flex flex-col gap-4">
            <p className="text-sm">
              Anyone with this link sees the quotation&apos;s services, prices and terms, with no sign-in. It never
              shows costs, staff notes or who made it, and it keeps working after the validity date, then shows
              &quot;Expired&quot;.
            </p>
            <div className="grid gap-2">
              <Label htmlFor={linkId}>{`Link for ${name}`}</Label>
              <div className="flex gap-2">
                <Input
                  id={linkId}
                  readOnly
                  value={link}
                  onFocus={(event) => event.target.select()}
                  className="min-w-0 flex-1 text-sm"
                />
                <Button type="button" variant="outline" className="shrink-0" onClick={() => void copy()}>
                  <Copy aria-hidden="true" />
                  Copy
                </Button>
              </div>
            </div>
          </div>
        )}
        {!link && (
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              This quotation has no link yet. A link opens a page with its services, prices and terms; the customer
              needs no sign-in. Costs and staff notes are never shown.
            </p>
            <p className="text-sm text-muted-foreground">The WhatsApp text adds the link once it exists.</p>
          </div>
        )}
        {replacing && <ReplaceWarning name={name} />}
        {failure && (
          <FormAlert>
            <span>
              <strong className="block font-semibold">{failure.title}</strong>
              {failure.line}
            </span>
          </FormAlert>
        )}
        <DialogFooter className="gap-2">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <LinkButtons
            hasLink={Boolean(link)}
            replacing={replacing}
            isPending={create.isPending}
            onAsk={setReplacing}
            onMake={make}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const ReplaceWarning = ({ name }: { name: string }) => (
  <div
    role="alert"
    className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning/10 p-3 text-sm transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
  >
    <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
    <div className="min-w-0 flex-1">
      <p className="font-semibold">Make a new link?</p>
      <p className="mt-1">
        {`The old link stops working at once: anyone who opens it sees "Quote not found". Send the new link to ${name} again.`}
      </p>
    </div>
  </div>
)

type LinkButtonsProps = {
  hasLink: boolean
  replacing: boolean
  isPending: boolean
  onAsk: (replacing: boolean) => void
  onMake: () => void
}

/** "Create link"; with a link, "Make a new link", then "Keep this link" or the red "Make a new link" (AC-6). */
const LinkButtons = ({ hasLink, replacing, isPending, onAsk, onMake }: LinkButtonsProps) => {
  if (!hasLink) {
    return (
      <Button type="button" disabled={isPending} aria-busy={isPending || undefined} onClick={onMake}>
        <Link2 aria-hidden="true" />
        {(isPending && 'Creating') || 'Create link'}
      </Button>
    )
  }
  if (!replacing) {
    return (
      <Button type="button" variant="outline" onClick={() => onAsk(true)}>
        <RefreshCw aria-hidden="true" />
        Make a new link
      </Button>
    )
  }
  return (
    <>
      <Button type="button" variant="outline" disabled={isPending} onClick={() => onAsk(false)}>
        Keep this link
      </Button>
      <Button
        type="button"
        variant="destructive"
        disabled={isPending}
        aria-busy={isPending || undefined}
        onClick={onMake}
      >
        <RefreshCw aria-hidden="true" />
        {(isPending && 'Making') || 'Make a new link'}
      </Button>
    </>
  )
}

export default ShareLinkDialog
