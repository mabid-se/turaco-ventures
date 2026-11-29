'use client'

import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import { ROLE_LABELS } from '@/lib/auth'
import { formatDate } from '@/lib/format/formatDate'
import { type CreatedInvite, inviteShareLink } from '@/lib/staff'
import { Check, CircleCheck, Copy } from 'lucide-react'
import { useId, useState } from 'react'

type InviteSentProps = { invite: CreatedInvite; onDone: () => void }

/**
 * The sent panel (spec M2-06 AC-7): the link is shown this once, because the API keeps only its hash. "Copy link"
 * puts it on the clipboard; "Share on WhatsApp" opens a chat with the Q3 A message.
 */
const InviteSent = ({ invite, onDone }: InviteSentProps) => {
  const [copied, setCopied] = useState(false)
  const linkId = useId()
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(invite.inviteUrl)
      setCopied(true)
    } catch {
      // The link stays in the box, where it can be selected and copied by hand.
    }
  }

  return (
    <div className="flex flex-col gap-4 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <p className="flex items-start gap-3 rounded-xl bg-success/10 p-3">
        <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
        <span>
          <strong className="block font-semibold">Invite sent to {invite.email}</strong>
          <span className="block text-sm text-muted-foreground">
            {ROLE_LABELS[invite.role]} · the link works until {formatDate(invite.expiresAt)}.
          </span>
        </span>
      </p>
      <div className="grid gap-2">
        <Label htmlFor={linkId}>Invite link</Label>
        <Input
          id={linkId}
          readOnly
          value={invite.inviteUrl}
          aria-describedby={`${linkId}-note`}
          onFocus={(event) => event.target.select()}
        />
        <p id={`${linkId}-note`} className="text-sm text-muted-foreground">
          This link is shown only once. Share it if the email does not arrive.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => void copy()}>
          <CopyLabel copied={copied} />
        </Button>
        <Button asChild variant="whatsapp">
          <a href={inviteShareLink(invite)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon aria-hidden="true" />
            Share on WhatsApp
          </a>
        </Button>
      </div>
      <div className="flex justify-end">
        <Button type="button" onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  )
}

const CopyLabel = ({ copied }: { copied: boolean }) => {
  if (copied) {
    return (
      <>
        <Check aria-hidden="true" />
        Copied
      </>
    )
  }
  return (
    <>
      <Copy aria-hidden="true" />
      Copy link
    </>
  )
}

export default InviteSent
