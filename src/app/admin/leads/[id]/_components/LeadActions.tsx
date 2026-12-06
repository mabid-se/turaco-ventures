'use client'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import { type LeadDetail, useArchiveLead } from '@/hooks/use-lead-detail'
import { ApiError } from '@/lib/api'
import { leadEditLink, LEADS_PAGE_LINK } from '@/lib/auth'
import { Archive, Ellipsis, Pencil } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

const UNREACHABLE = 'We could not reach the server. Please try again in a minute.'

/** A failure the dialog explains; sign-in, 403 and 404 are handled elsewhere (spec M4-02 AC-10, Error behavior). */
const dialogError = (error: unknown) => {
  const isHandled = error instanceof ApiError && (error.isUnauthorized || error.isForbidden || error.status === 404)
  return error && !isHandled ? UNREACHABLE : undefined
}

/** "Edit details" and "More actions" with "Archive lead" behind a confirm dialog (spec M4-02 AC-7, AC-9, AC-10). */
const LeadActions = ({ lead }: { lead: LeadDetail }) => {
  const router = useRouter()
  const archive = useArchiveLead(lead.id)
  const [open, setOpen] = useState(false)

  const confirm = () =>
    archive.mutate(undefined, {
      onSuccess: () => {
        setOpen(false)
        toast.success(`Lead ${lead.leadNumber} archived`)
        router.push(LEADS_PAGE_LINK)
        archive.forget()
      },
      onError: (error) => {
        if (!(error instanceof ApiError) || !error.isForbidden) return
        setOpen(false)
        toast.error(error.message)
      },
    })

  return (
    <>
      <Button asChild variant="outline">
        <Link href={leadEditLink(lead.id)}>
          <Pencil aria-hidden="true" />
          Edit details
        </Link>
      </Button>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="icon" aria-label={`More actions for ${lead.name}`}>
            <Ellipsis aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 rounded-xl p-1.5">
          <DropdownMenuItem
            variant="destructive"
            className="min-h-11 rounded-lg"
            onSelect={() => {
              archive.reset()
              setOpen(true)
            }}
          >
            <Archive aria-hidden="true" />
            Archive lead
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Archive this lead?"
        description={`It leaves the leads list, the board and the dashboard, and its page no longer opens. The number ${lead.leadNumber} is never used again. This cannot be undone.`}
        confirmLabel="Archive lead"
        pendingLabel="Archiving"
        cancelLabel="Keep lead"
        destructive
        isPending={archive.isPending}
        error={dialogError(archive.error)}
        onConfirm={confirm}
      >
        <p className="font-semibold">
          <span className="tabular-nums">{lead.leadNumber}</span> {lead.name}
        </p>
      </ConfirmDialog>
    </>
  )
}

export default LeadActions
