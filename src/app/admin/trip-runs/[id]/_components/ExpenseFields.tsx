'use client'

import { RotateCcw } from 'lucide-react'
import { Controller, useWatch } from 'react-hook-form'

import SegmentedControl from '@/app/_components/shared/SegmentedControl'
import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import DateField from '@/app/_components/shared/form/DateField'
import FieldFrame from '@/app/_components/shared/form/FieldFrame'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import type { ExpenseForm } from '@/hooks/use-expense-form'
import { useExpenseCategories } from '@/hooks/use-expenses'
import { NOTE_MAX, PAYMENT_METHOD_LABELS, quickAddsFor, type ExpenseCategory } from '@/lib/expenses'
import { pakistanToday } from '@/lib/format/formatCalendarDate'

const METHODS = (['cash', 'transaction'] as const).map((value) => ({ value, label: PAYMENT_METHOD_LABELS[value] }))
const HINT = 'text-sm text-muted-foreground'
const CHIP =
  'inline-flex min-h-11 cursor-pointer items-center rounded-full border bg-card px-4 text-sm font-semibold transition duration-150 hover:bg-muted active:scale-98 aria-pressed:border-transparent aria-pressed:bg-secondary aria-pressed:text-secondary-foreground motion-reduce:transition-none'

type FieldsProps = { form: ExpenseForm }

type ExpenseFieldsProps = FieldsProps & {
  /** The quick-add chips, on the add form only (spec M6-04b AC-5). */
  quickAdd?: boolean
  /** The saved expense's category, listed as "Tips · Not in use" when turned off (spec M6-04b AC-7). */
  saved?: ExpenseCategory
}

/** The amount, big for the thumb, with the number keypad (AC-3). */
const AmountField = ({ form }: FieldsProps) => (
  <FieldFrame
    label="Amount"
    required
    description="Whole rupees, PKR 1 to PKR 10,000,000."
    error={form.formState.errors.amount?.message}
  >
    {(control) => (
      <div className="flex h-14 items-center gap-2 rounded-md border border-input bg-card px-3.5 transition-colors has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/35 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20">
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
          className="min-w-0 flex-1 bg-transparent text-2xl font-semibold tabular-nums outline-none placeholder:text-muted-foreground"
        />
      </div>
    )}
  </FieldFrame>
)

/** Toll, Fuel and Breakfast fill the category and the note (AC-5); a chip without its category is hidden (Q3 A). */
const QuickAdd = ({ form, categories }: FieldsProps & { categories: ExpenseCategory[] }) => {
  const [categoryId, note] = useWatch({ control: form.control, name: ['categoryId', 'note'] })
  const chips = quickAddsFor(categories)
  if (chips.length === 0) return null

  const fill = (chip: (typeof chips)[number]) => {
    form.setValue('categoryId', chip.categoryId, { shouldDirty: true })
    form.setValue('note', chip.note, { shouldDirty: true })
    form.clearErrors(['categoryId', 'note'])
  }
  return (
    <div role="group" aria-label="Quick add" className="grid gap-2">
      <p className="text-sm font-medium">Quick add</p>
      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <button
            key={chip.label}
            type="button"
            aria-pressed={chip.categoryId === categoryId && chip.note === note}
            onClick={() => fill(chip)}
            className={CHIP}
          >
            {chip.label}
          </button>
        ))}
      </div>
      <p className={HINT}>Fills the category and the note.</p>
    </div>
  )
}

/** The active categories with a search (AC-4); a failed load offers "Try again" in their place. */
type CategoryProps = FieldsProps & { categories: ReturnType<typeof useExpenseCategories>; saved?: ExpenseCategory }

const CategoryField = ({ form, categories, saved }: CategoryProps) => {
  if (categories.isError) {
    return (
      <div className="grid gap-2">
        <p className="text-sm font-medium">Category</p>
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm">
          We could not load the categories
          <Button type="button" variant="outline" size="sm" onClick={() => void categories.refetch()}>
            <RotateCcw aria-hidden="true" />
            Try again
          </Button>
        </div>
      </div>
    )
  }
  const options = (categories.data ?? []).map((item) => ({ value: item.id, label: item.name }))
  if (saved && !saved.isActive) options.push({ value: saved.id, label: `${saved.name} · Not in use` })
  return (
    <Controller
      control={form.control}
      name="categoryId"
      render={({ field, fieldState }) => (
        <ComboboxField
          label="Category"
          required
          placeholder="Choose a category"
          description="Only categories in use are listed."
          options={options}
          value={field.value}
          onChange={field.onChange}
          ref={field.ref}
          error={fieldState.error?.message}
        />
      )}
    />
  )
}

/**
 * The add-expense fields in thumb order (spec M6-03 AC-2 to AC-6, mockup `m6-03`): amount, quick add, category, how it
 * was paid, the Pakistan date and time, and the note with its counter.
 */
const ExpenseFields = ({ form, quickAdd = true, saved }: ExpenseFieldsProps) => {
  const categories = useExpenseCategories()
  const note = useWatch({ control: form.control, name: 'note' })
  const { errors } = form.formState

  return (
    <>
      <AmountField form={form} />
      {quickAdd && <QuickAdd form={form} categories={categories.data ?? []} />}
      <CategoryField form={form} categories={categories} saved={saved} />
      <div className="grid gap-2">
        <p aria-hidden="true" className="text-sm font-medium">
          Paid by
        </p>
        <Controller
          control={form.control}
          name="paymentMethod"
          render={({ field }) => (
            <SegmentedControl label="Paid by" options={METHODS} value={field.value} onChange={field.onChange} />
          )}
        />
        <p className={HINT}>Transaction: a bank transfer, card or mobile wallet.</p>
      </div>
      <div className="grid grid-cols-2 items-start gap-3">
        <Controller
          control={form.control}
          name="date"
          render={({ field, fieldState }) => (
            <DateField
              label="Date"
              required
              value={field.value}
              onChange={field.onChange}
              ref={field.ref}
              max={pakistanToday()}
              error={fieldState.error?.message}
            />
          )}
        />
        <TextField
          label="Time"
          required
          type="time"
          description="Now, unless you change it. Never in the future."
          error={errors.time?.message}
          {...form.register('time')}
        />
      </div>
      <TextareaField
        label="Note (optional)"
        placeholder="For example: Diesel at the Skardu PSO pump"
        maxLength={NOTE_MAX}
        rows={3}
        description={`${note.length} / ${NOTE_MAX}`}
        error={errors.note?.message}
        {...form.register('note')}
      />
    </>
  )
}

export default ExpenseFields
