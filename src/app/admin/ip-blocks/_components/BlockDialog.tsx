'use client'

import FormAlert from '@/app/_components/shared/FormAlert'
import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/app/_components/ui/dialog'
import { useCreateIpBlock } from '@/hooks/use-ip-blocks'
import { ApiError } from '@/lib/api'
import { BLOCK_LENGTHS, blockEndsAt } from '@/lib/ip-blocks'
import { SHEET_DIALOG } from '@/lib/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const IP_RULE = 'Enter an IP address like 203.0.113.50'
const REASON_RULE = 'Write a reason of at least 3 characters'
const isIp = (value: string) => z.ipv4().safeParse(value).success || z.ipv6().safeParse(value).success

const blockSchema = z.object({
  ip: z.string().trim().refine(isIp, IP_RULE),
  reason: z.string().trim().min(3, REASON_RULE).max(200, 'Keep the reason to 200 characters or fewer'),
  days: z.enum(['1', '7', '30', '']),
})
type BlockValues = z.infer<typeof blockSchema>

const FIELDS = ['ip', 'reason'] as const
const NETWORK_ALERT = 'We could not block this address. Check your connection and try again.'

/** A 409 or the API's field messages show under the fields; anything else in the alert above the buttons. */
const alertOf = (error: Error | null) => {
  if (!error) return null
  if (!(error instanceof ApiError) || !error.fromApi) return NETWORK_ALERT
  if (error.status === 409 || Object.keys(error.fieldErrors).length > 0) return null
  return error.message
}

type BlockDialogProps = {
  open: boolean
  /** The address to start with: a refused request's (AC-5), or empty. */
  ip: string
  onOpenChange: (open: boolean) => void
  onBlocked: () => void
}

/**
 * "Block an address" (spec M7-09 AC-6, Q2 A): the IP, a reason and how long, checked before sending, with the warning
 * that one address may be many people. One request; a 409 shows under IP, other failures keep the form as it is.
 */
const BlockDialog = ({ open, ip, onOpenChange, onBlocked }: BlockDialogProps) => {
  const block = useCreateIpBlock()
  const form = useForm<BlockValues>({ resolver: zodResolver(blockSchema), defaultValues: { ip, reason: '', days: '' } })
  const { errors } = form.formState
  const alert = alertOf(block.error)

  useEffect(() => {
    if (open) form.reset({ ip, reason: '', days: '' })
  }, [open, ip, form])

  const submit = form.handleSubmit((values) => {
    const endsAt = blockEndsAt(values.days, new Date())
    block.mutate(
      { ip: values.ip, reason: values.reason, ...(endsAt && { endsAt }) },
      {
        onSuccess: () => {
          toast.success(`${values.ip} is blocked`)
          onBlocked()
          onOpenChange(false)
        },
        onError: (error) => {
          if (!(error instanceof ApiError)) return
          if (error.status === 409) form.setError('ip', { message: error.message })
          for (const [field, message] of Object.entries(error.fieldErrors)) {
            const name = FIELDS.find((item) => item === field)
            if (name) form.setError(name, { message })
          }
        },
      },
    )
  })
  const openChange = (next: boolean) => {
    if (block.isPending) return
    if (!next) block.reset()
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogContent className={SHEET_DIALOG}>
        <div>
          <DialogTitle className="text-h3">Block an address</DialogTitle>
          <DialogDescription className="mt-1 text-muted-foreground">
            Every request from it is refused until the block ends.
          </DialogDescription>
        </div>
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <TextField
            label="IP address"
            autoComplete="off"
            inputMode="decimal"
            placeholder="203.0.113.50"
            maxLength={45}
            required
            error={errors.ip?.message}
            {...form.register('ip')}
          />
          <TextField
            label="Reason"
            autoComplete="off"
            placeholder="Sent 500 quote requests in an hour"
            maxLength={200}
            required
            error={errors.reason?.message}
            {...form.register('reason')}
          />
          <ChoiceField legend="Ends" variant="chip" options={BLOCK_LENGTHS} inputProps={form.register('days')} />
          <p className="text-sm text-muted-foreground">
            One mobile address can be shared by many real customers, and if it is your own address you lose access too.
          </p>
          {alert && <FormAlert>{alert}</FormAlert>}
          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" disabled={block.isPending} onClick={() => openChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={block.isPending}
              aria-busy={block.isPending || undefined}
            >
              {block.isPending ? 'Blocking' : 'Block'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default BlockDialog
