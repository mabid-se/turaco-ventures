'use client'

import FieldFrame, { type FieldFrameProps } from '@/app/_components/shared/form/FieldFrame'
import { Calendar } from '@/app/_components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/app/_components/ui/popover'
import { calendarDateFromDate, dateFromCalendarDate, formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { CalendarDays } from 'lucide-react'
import { type Ref, useState } from 'react'

type DateFieldProps = FieldFrameProps & {
  /** The chosen date as `YYYY-MM-DD`, or '' for none; drive it with react-hook-form's Controller. */
  value: string
  onChange: (value: string) => void
  /** The earliest date that can be picked, as `YYYY-MM-DD` (for example today on the Pakistan calendar). */
  min?: string
  /** The month to open on while nothing is chosen, as `YYYY-MM-DD` (check-out opens on the check-in month). */
  month?: string
  /** The button, so react-hook-form can focus the field on an error (Controller's field.ref). */
  ref?: Ref<HTMLButtonElement>
  /** A disabled field cannot be opened (M1-06 "Not decided yet"). */
  disabled?: boolean
}

const TRIGGER =
  'flex h-11 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-input bg-card px-3.5 text-left text-base text-foreground transition-colors outline-none disabled:cursor-not-allowed disabled:opacity-50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 aria-expanded:border-ring aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[empty=true]:text-muted-foreground dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40'

/** "Check-in" → "Choose the check-in date"; "Start date" → "Choose the start date". */
const pickerLabel = (label: string) => {
  const name = label.toLowerCase()
  return name.endsWith('date') ? `Choose the ${name}` : `Choose the ${name} date`
}

/**
 * A date field (spec M1-05 AC-7, Decision Q1; DESIGN.md Date Picker): a button that shows "Choose a date" or the date
 * as "November 20th, 2026", and opens the shadcn Calendar in a Popover. Never a native date input (STANDARDS 13.4),
 * whose text follows the browser. Days before `min` cannot be picked; picking a day closes the calendar.
 */
const DateField = (props: DateFieldProps) => {
  const { label, description, error, required, id, value, onChange, min, month, ref, disabled } = props
  const [isOpen, setOpen] = useState(false)
  const selected = dateFromCalendarDate(value) ?? undefined
  const earliest = dateFromCalendarDate(min ?? '') ?? undefined
  const opening = dateFromCalendarDate(month ?? '') ?? earliest

  const pick = (date: Date | undefined) => {
    if (!date) return
    onChange(calendarDateFromDate(date))
    setOpen(false)
  }

  return (
    <FieldFrame label={label} description={description} error={error} required={required} id={id}>
      {(control) => (
        <Popover open={isOpen} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              ref={ref}
              type="button"
              disabled={disabled}
              aria-haspopup="dialog"
              data-empty={!selected}
              className={TRIGGER}
              {...control}
            >
              <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="min-w-0 truncate">{selected ? formatCalendarDate(value) : 'Choose a date'}</span>
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" aria-label={pickerLabel(label)} className="w-auto p-2">
            <Calendar
              mode="single"
              selected={selected}
              onSelect={pick}
              defaultMonth={selected ?? opening}
              disabled={earliest && { before: earliest }}
            />
          </PopoverContent>
        </Popover>
      )}
    </FieldFrame>
  )
}

export default DateField
