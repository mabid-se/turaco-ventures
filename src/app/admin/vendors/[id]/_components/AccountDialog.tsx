'use client'

import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import {
  accountDefaults,
  accountFormSchema,
  type AccountFormInput,
  type AccountFormValues,
  type BankAccountDraft,
} from '@/lib/vendor-bank-accounts'
import { zodResolver } from '@hookform/resolvers/zod'
import type { FormEvent } from 'react'
import { useForm } from 'react-hook-form'

type AccountDialogProps = {
  /** The row being edited, or `null` for "Add account or wallet"; the dialog is open while this is not `undefined`. */
  draft: BankAccountDraft | null | undefined
  /** "Karim Hotel Skardu (TVN-001)", under the title. */
  vendorLine: string
  /** The normalized numbers of the other rows, so the same number is not added twice (AC-8). */
  others: readonly string[]
  onDone: (values: AccountFormValues) => void
  onClose: () => void
}

/**
 * "Account or wallet" (spec M3-02b AC-8, mockup `m3-02`): one row of the list. "Done" puts it in the list; the list
 * itself is saved with "Save accounts".
 */
const AccountDialog = ({ draft, vendorLine, others, onDone, onClose }: AccountDialogProps) => (
  <Dialog open={draft !== undefined} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-lg">
      {draft !== undefined && (
        <AccountForm draft={draft} vendorLine={vendorLine} others={others} onDone={onDone} onClose={onClose} />
      )}
    </DialogContent>
  </Dialog>
)

const AccountForm = ({ draft, vendorLine, others, onDone, onClose }: AccountDialogProps) => {
  const form = useForm<AccountFormInput, unknown, AccountFormValues>({
    resolver: zodResolver(accountFormSchema(others)),
    defaultValues: accountDefaults(draft ?? undefined),
  })
  const errors = form.formState.errors
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.stopPropagation()
    void form.handleSubmit(onDone)(event)
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Account or wallet</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">{vendorLine}</DialogDescription>
      </div>
      <TextField
        label="Bank or wallet"
        required
        description="A wallet is an account too: JazzCash or Easypaisa."
        error={errors.bankName?.message}
        {...form.register('bankName')}
      />
      <TextField
        label="Account title"
        required
        error={errors.accountTitle?.message}
        {...form.register('accountTitle')}
      />
      <TextField
        label="Account number or IBAN"
        required
        description="Spaces and dashes are removed when saved."
        error={errors.accountNumber?.message}
        {...form.register('accountNumber')}
      />
      <TextField label="Branch (optional)" error={errors.branch?.message} {...form.register('branch')} />
      <TextareaField label="Notes (optional)" rows={2} error={errors.notes?.message} {...form.register('notes')} />
      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <p className="mr-auto text-sm text-muted-foreground">The list is saved with “Save accounts”.</p>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Done</Button>
      </div>
    </form>
  )
}

export default AccountDialog
