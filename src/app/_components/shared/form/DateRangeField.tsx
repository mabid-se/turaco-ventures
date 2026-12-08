'use client'

import FieldFrame, { type FieldFrameProps } from '@/app/_components/shared/form/FieldFrame'
import { Calendar } from '@/app/_components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/app/_components/ui/popover'
import { calendarDateFromDate, dateFromCalendarDate, formatCalendarRange } from '@/lib/format/formatCalendarDate'
import { CalendarDays } from 'lucide-react'
import { useState } from 'react'

/** A first and last day as `YYYY-MM-DD`, both included. */
export type DateRange = { from: string; to: string }

type DateRangeFieldProps = FieldFrameProps & {
  value: DateRange | null
  onChange: (value: DateRange) => void
  /** The month to open on while nothing is chosen, as `YYYY-MM-DD`. */
  month?: string
}

const TRIGGER =
  'flex h-11 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-input bg-card px-3.5 text-left text-base text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 aria-expanded:border-ring aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[empty=true]:text-muted-foreground'

/**
 * A date range field (spec M4-08 AC-2; DESIGN.md Date Picker): a button showing "November 1st to 15th, 2026" that opens
 * the shadcn Calendar in range mode. The first click picks the start, the second the end (either order); then it
 * closes. Never a native date input (STANDARDS 13.4).
 */
const DateRangeField = (props: DateRangeFieldProps) => {
  const { value, onChange, month, ...frame } = props
  const [isOpen, setOpen] = useState(false)
  const [start, setStart] = useState<Date | null>(null)
  const from = dateFromCalendarDate(value?.from ?? '') ?? undefined
  const to = dateFromCalendarDate(value?.to ?? '') ?? undefined
  const selected = start ? { from: start, to: undefined } : { from, to }

  const openChange = (next: boolean) => {
    setOpen(next)
    setStart(null)
  }
  const pick = (day: Date) => {
    if (!start) return setStart(day)
    const [first, last] = [start, day].sort((a, b) => a.getTime() - b.getTime())
    onChange({ from: calendarDateFromDate(first!), to: calendarDateFromDate(last!) })
    openChange(false)
  }

  return (
    <FieldFrame {...frame}>
      {(control) => (
        <Popover open={isOpen} onOpenChange={openChange}>
          <PopoverTrigger asChild>
            <button type="button" aria-haspopup="dialog" data-empty={!value} className={TRIGGER} {...control}>
              <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="min-w-0 truncate">
                {value ? formatCalendarRange(value.from, value.to) : 'Choose the dates'}
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" aria-label="Choose the period" className="w-auto p-2">
            <Calendar
              mode="range"
              selected={selected}
              onSelect={() => undefined}
              onDayClick={pick}
              defaultMonth={from ?? dateFromCalendarDate(month ?? '') ?? undefined}
            />
            <p aria-live="polite" className="border-t px-2 pt-2 text-sm text-muted-foreground">
              {start && 'Now choose the last day'}
            </p>
          </PopoverContent>
        </Popover>
      )}
    </FieldFrame>
  )
}

export default DateRangeField
