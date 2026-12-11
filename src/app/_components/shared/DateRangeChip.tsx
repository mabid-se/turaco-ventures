'use client'

import { CalendarDays, ChevronDown } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/app/_components/ui/button'
import { Calendar } from '@/app/_components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/app/_components/ui/popover'
import {
  calendarDateFromDate,
  dateFromCalendarDate,
  formatCalendarDate,
  formatCalendarRange,
} from '@/lib/format/formatCalendarDate'

/** The first and last day as `YYYY-MM-DD`, both included; `''` for an open end. */
export type ChipRange = { from: string; to: string }
export type RangePreset = { label: string; range: ChipRange }

type DateRangeChipProps = {
  /** The filter's name ("Start date"): the chip's text while empty and the panel's name. */
  name: string
  value: ChipRange
  onChange: (value: ChipRange) => void
  /** Quick ranges above the calendar ("This month"). */
  presets?: readonly RangePreset[]
  /** The words before the range in the panel ("Runs starting"). */
  summary: string
  /** The month to open on while nothing is set, as `YYYY-MM-DD`. */
  month?: string
}

const EMPTY: ChipRange = { from: '', to: '' }

/** "December 1st to 31st, 2026", "from December 10th, 2026" or "to January 31st, 2027"; `''` when nothing is set. */
function rangeText({ from, to }: ChipRange) {
  if (from && to) return formatCalendarRange(from, to)
  if (from) return `from ${formatCalendarDate(from)}`
  if (to) return `to ${formatCalendarDate(to)}`
  return ''
}

/**
 * A date range filter chip (spec M6-01 AC-3, mockup `m6-01`, as the range calendar of `m4-06`): dashed until set, then
 * filled with the range. Its panel has the presets, the range calendar (first click the start, second the end, either
 * order), the chosen range, Clear and Done.
 */
const DateRangeChip = ({ name, value, onChange, presets = [], summary, month }: DateRangeChipProps) => {
  const [isOpen, setOpen] = useState(false)
  const [start, setStart] = useState<Date | null>(null)
  const text = rangeText(value)
  const from = dateFromCalendarDate(value.from) ?? undefined
  const to = dateFromCalendarDate(value.to) ?? undefined
  const selected = start ? { from: start, to: undefined } : { from, to }
  const chosen = text ? `${summary} ${text}` : 'Choose the first and last day'

  const openChange = (next: boolean) => {
    setOpen(next)
    setStart(null)
  }
  const pick = (day: Date) => {
    if (!start) return setStart(day)
    const [first, last] = [start, day].sort((a, b) => a.getTime() - b.getTime())
    onChange({ from: calendarDateFromDate(first!), to: calendarDateFromDate(last!) })
    setStart(null)
  }
  const choose = (range: ChipRange) => {
    setStart(null)
    onChange(range)
  }

  return (
    <Popover open={isOpen} onOpenChange={openChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          data-pick={text ? 'in' : 'off'}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-input px-4 text-sm font-semibold text-muted-foreground transition hover:bg-accent hover:text-accent-foreground active:scale-95 aria-expanded:bg-accent data-[pick=in]:border-solid data-[pick=in]:border-transparent data-[pick=in]:bg-secondary data-[pick=in]:text-secondary-foreground motion-reduce:transition-none"
        >
          <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
          <span className="max-w-72 truncate">{[name, text].filter(Boolean).join(': ')}</span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={name}
        className="w-auto gap-0 p-0 duration-150 motion-reduce:animate-none"
      >
        {presets.length > 0 && (
          <div className="flex flex-wrap gap-1 border-b p-2">
            {presets.map((preset) => (
              <Button key={preset.label} type="button" variant="ghost" onClick={() => choose(preset.range)}>
                {preset.label}
              </Button>
            ))}
          </div>
        )}
        <div className="p-2">
          <Calendar
            mode="range"
            selected={selected}
            onSelect={() => undefined}
            onDayClick={pick}
            defaultMonth={from ?? dateFromCalendarDate(month ?? '') ?? undefined}
          />
        </div>
        <p aria-live="polite" className="border-t px-4 pt-3 text-sm text-muted-foreground">
          {start ? 'Now choose the last day' : chosen}
        </p>
        <div className="flex justify-end gap-2 p-2">
          <Button type="button" variant="ghost" onClick={() => choose(EMPTY)}>
            Clear
          </Button>
          <Button type="button" variant="secondary" onClick={() => openChange(false)}>
            Done
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default DateRangeChip
