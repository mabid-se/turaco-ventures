'use client'

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/app/_components/ui/alert-dialog'
import { Button } from '@/app/_components/ui/button'
import type { ReactNode } from 'react'

import FormAlert from './FormAlert'

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel: string
  /** The button that closes without acting, "Cancel" unless the mockup names it ("Keep active"). */
  cancelLabel?: string
  /** More text under the description, for example who is affected. */
  children?: ReactNode
  /** Why the last try failed; the dialog stays open so the person can try again. */
  error?: string
  /** Shown on the confirm button while the action runs, for example "Deleting...". */
  pendingLabel?: string
  destructive?: boolean
  /** The mutation's pending state. Locks the dialog so a second press does nothing. */
  isPending?: boolean
  /** The feature closes the dialog itself when the action succeeds. */
  onConfirm: () => void
}

/** Confirmation for actions that are hard to undo (spec M0-05 AC-8). */
const ConfirmDialog = (props: ConfirmDialogProps) => {
  const { open, onOpenChange, title, description, confirmLabel, pendingLabel, isPending = false } = props
  const { cancelLabel = 'Cancel', children, error } = props
  const variant = props.destructive ? 'destructive' : 'default'

  function handleOpenChange(next: boolean) {
    if (isPending) return
    onOpenChange(next)
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {children && <div className="text-sm">{children}</div>}
        {error && <FormAlert>{error}</FormAlert>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>{cancelLabel}</AlertDialogCancel>
          <Button
            type="button"
            variant={variant}
            disabled={isPending}
            aria-busy={isPending || undefined}
            onClick={props.onConfirm}
          >
            {isPending ? (pendingLabel ?? confirmLabel) : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default ConfirmDialog
