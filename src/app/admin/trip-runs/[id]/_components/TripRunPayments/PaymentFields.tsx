'use client'

import { Controller, useWatch } from 'react-hook-form'

import SegmentedControl from '@/app/_components/shared/SegmentedControl'
import DateField from '@/app/_components/shared/form/DateField'
import FieldFrame from '@/app/_components/shared/form/FieldFrame'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import type { PaymentForm } from '@/hooks/use-payment-form'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { PAYMENT_METHOD_NAMES, PAYMENT_METHODS, PAYMENT_NOTE_MAX, REFERENCE_MAX } from '@/lib/payments'

const METHODS = PAYMENT_METHODS.map((value) => ({ value, label: PAYMENT_METHOD_NAMES[value] }))

/** The amount in whole rupees, with the number keypad (AC-5). */
const AmountField = ({ form }: { form: PaymentForm }) => (
  <FieldFrame label="Amount" required error={form.formState.errors.amount?.message}>
    {(control) => (
      <div className="flex h-12 items-center gap-2 rounded-md border border-input bg-card px-3.5 transition-colors has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/35 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20">
        <span aria-hidden="true" className="font-semibold text-muted-foreground">
          PKR
        </span>
        <input
          {...form.register('amount')}
          {...control}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          className="min-w-0 flex-1 bg-transparent text-lg font-semibold tabular-nums outline-none placeholder:text-muted-foreground"
        />
      </div>
    )}
  </FieldFrame>
)

/**
 * The payment's fields (spec M6-05 AC-5, AC-7; mockup `m6-02` Record payment): amount, method, the Pakistan date and
 * time, the reference and the staff-only note with its counter.
 */
const PaymentFields = ({ form }: { form: PaymentForm }) => {
  const note = useWatch({ control: form.control, name: 'note' })
  const { errors } = form.formState

  return (
    <>
      <AmountField form={form} />
      <div className="grid gap-2">
        <p aria-hidden="true" className="text-sm font-medium">
          Method
        </p>
        <Controller
          control={form.control}
          name="method"
          render={({ field }) => (
            <SegmentedControl label="Method" options={METHODS} value={field.value} onChange={field.onChange} />
          )}
        />
      </div>
      <div className="grid grid-cols-2 items-start gap-3">
        <Controller
          control={form.control}
          name="date"
          render={({ field, fieldState }) => (
            <DateField
              label="Paid on"
              required
              value={field.value}
              onChange={field.onChange}
              ref={field.ref}
              max={pakistanToday()}
              error={fieldState.error?.message}
            />
          )}
        />
        <TextField label="Time" required type="time" error={errors.time?.message} {...form.register('time')} />
      </div>
      <p className="-mt-2 text-sm text-muted-foreground">When the customer paid. Never in the future.</p>
      <TextField
        label="Reference (optional)"
        maxLength={REFERENCE_MAX}
        autoComplete="off"
        description="Bank transaction id, wallet reference or cheque number. Up to 100 characters."
        error={errors.reference?.message}
        {...form.register('reference')}
      />
      <div className="grid gap-1">
        <TextareaField
          label="Note (optional)"
          maxLength={PAYMENT_NOTE_MAX}
          rows={3}
          description={`${note.length} / ${PAYMENT_NOTE_MAX}`}
          error={errors.note?.message}
          {...form.register('note')}
        />
        <p className="text-sm text-muted-foreground">For staff only; never on the receipt or the WhatsApp text.</p>
      </div>
    </>
  )
}

export default PaymentFields
