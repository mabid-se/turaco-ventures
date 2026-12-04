'use client'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { useSaveBankAccounts } from '@/hooks/use-vendor-bank-accounts'
import { vendorFailureOf } from '@/hooks/use-vendors'
import {
  type AccountFormValues,
  type BankAccount,
  type BankAccountDraft,
  bankAccountsBody,
  displayAccountNumber,
  MAX_BANK_ACCOUNTS,
  normalizeAccountNumber,
} from '@/lib/vendor-bank-accounts'
import type { VendorDetail } from '@/lib/vendors'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import AccountDialog from './AccountDialog'

type BankAccountsDialogProps = {
  vendor: VendorDetail
  saved: readonly BankAccount[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

const STATUS_LINE = { unchanged: 'No changes yet', changed: 'You have unsaved changes', saving: 'Saving' } as const

/**
 * "Bank accounts and wallets" (spec M3-02b AC-7 to AC-9, mockup `m3-02`): the rows are added, edited, moved and
 * removed here, then saved as one list. A failure keeps the dialog and its changes.
 */
const BankAccountsDialog = ({ vendor, saved, open, onOpenChange }: BankAccountsDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-2xl">
      {open && <AccountsEditor vendor={vendor} saved={saved} onOpenChange={onOpenChange} />}
    </DialogContent>
  </Dialog>
)

const move = <Item,>(items: readonly Item[], from: number, to: number) => {
  const next = [...items]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item!)
  return next
}

/** The row dialog's draft: `undefined` when closed, `null` for a new row, else the row being edited. */
const draftOf = (rows: readonly BankAccountDraft[], editing: number | 'new' | null) => {
  if (editing === null) return undefined
  if (editing === 'new') return null
  return rows[editing]
}

type RowActionsProps = { name: string; index: number; count: number; onEdit: () => void; onMove: (to: number) => void }

/** Edit, move up and down, and remove, each named after the row ("Move Easypaisa up"). */
const RowActions = ({ name, index, count, onEdit, onMove, onRemove }: RowActionsProps & { onRemove: () => void }) => (
  <div className="flex shrink-0 items-center gap-1">
    <Button type="button" variant="ghost" size="icon" aria-label={`Edit ${name}`} onClick={onEdit}>
      <Pencil aria-hidden="true" />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Move ${name} up`}
      disabled={index === 0}
      onClick={() => onMove(index - 1)}
    >
      <ArrowUp aria-hidden="true" />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Move ${name} down`}
      disabled={index === count - 1}
      onClick={() => onMove(index + 1)}
    >
      <ArrowDown aria-hidden="true" />
    </Button>
    <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${name}`} onClick={onRemove}>
      <Trash2 aria-hidden="true" className="text-destructive" />
    </Button>
  </div>
)

const AccountsEditor = ({ vendor, saved, onOpenChange }: Omit<BankAccountsDialogProps, 'open'>) => {
  const [rows, setRows] = useState<BankAccountDraft[]>([...saved])
  /** The row in the row dialog: its index, 'new' for "Add account or wallet", or `null` when closed. */
  const [editing, setEditing] = useState<number | 'new' | null>(null)
  const save = useSaveBankAccounts(vendor.id)
  const hasChanges = JSON.stringify(bankAccountsBody(rows)) !== JSON.stringify(bankAccountsBody(saved))
  const status = (save.isPending && 'saving') || (hasChanges && 'changed') || 'unchanged'
  const failure = vendorFailureOf(save.error)
  const others = rows.filter((_, index) => index !== editing).map((row) => normalizeAccountNumber(row.accountNumber))

  const done = (values: AccountFormValues) => {
    if (editing === 'new') setRows([...rows, values])
    if (typeof editing === 'number')
      setRows(rows.map((row, index) => (index === editing ? { ...row, ...values } : row)))
    setEditing(null)
  }
  const submit = () =>
    save.mutate(bankAccountsBody(rows), {
      onSuccess: () => {
        toast.success('Bank accounts saved', { description: 'The first one is the default.' })
        onOpenChange(false)
      },
    })

  return (
    <div className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Bank accounts and wallets</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          Where we pay this vendor, in order. Seen only by the super admin, accounts and operations.
        </DialogDescription>
      </div>
      {rows.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No bank accounts or wallets yet. Add the one this vendor is paid in.
        </p>
      )}
      {rows.length > 0 && (
        <ol className="divide-y rounded-xl border">
          {rows.map((row, index) => (
            <li key={row.id ?? `new-${index}`} className="flex items-center gap-3 py-2 pr-2 pl-4">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {row.bankName}
                  {index === 0 && <Badge variant="secondary">Default</Badge>}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {row.accountTitle} · {displayAccountNumber(normalizeAccountNumber(row.accountNumber))}
                </p>
              </div>
              <RowActions
                name={row.bankName}
                index={index}
                count={rows.length}
                onEdit={() => setEditing(index)}
                onMove={(to) => setRows(move(rows, index, to))}
                onRemove={() => setRows(rows.filter((_, at) => at !== index))}
              />
            </li>
          ))}
        </ol>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          <span className="tabular-nums">
            {rows.length} of {MAX_BANK_ACCOUNTS}
          </span>{' '}
          · the first one is the default
        </p>
        <Button
          type="button"
          variant="outline"
          aria-haspopup="dialog"
          disabled={rows.length >= MAX_BANK_ACCOUNTS}
          onClick={() => setEditing('new')}
        >
          <Plus aria-hidden="true" />
          Add account or wallet
        </Button>
      </div>
      {failure && <FormAlert>{failure}</FormAlert>}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <p aria-live="polite" className="mr-auto text-sm text-muted-foreground">
          {STATUS_LINE[status]}
        </p>
        <Button type="button" variant="ghost" disabled={save.isPending} onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button
          type="button"
          disabled={!hasChanges || save.isPending}
          aria-busy={save.isPending || undefined}
          onClick={submit}
        >
          {save.isPending ? 'Saving' : 'Save accounts'}
        </Button>
      </div>
      <AccountDialog
        draft={draftOf(rows, editing)}
        vendorLine={`${vendor.name} (${vendor.code})`}
        others={others}
        onDone={done}
        onClose={() => setEditing(null)}
      />
    </div>
  )
}

export default BankAccountsDialog
