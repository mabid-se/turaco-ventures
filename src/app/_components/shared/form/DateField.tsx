'use client'

import { Combobox } from '@/app/_components/shared/form/ComboboxField'
import FieldFrame, { type FieldFrameProps } from '@/app/_components/shared/form/FieldFrame'
import { Calendar } from '@/app/_components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/app/_components/ui/popover'
import { calendarDateFromDate, dateFromCalendarDate, formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { CalendarDays } from 'lucide-react'
import { type Ref, useId, useState } from 'react'
import { type Matcher, type MonthCaptionProps, useDayPicker } from 'react-day-picker'

type DateFieldProps = FieldFrameProps & {
  /** The chosen date as `YYYY-MM-DD`, or '' for none; drive it with react-hook-form's Controller. */
  value: string
  onChange: (value: string) => void
  /** The earliest date that can be picked, as `YYYY-MM-DD` (for example today on the Pakistan calendar). */
  min?: string
  /** The latest date that can be picked, as `YYYY-MM-DD` (date of birth: today, spec M2-07). */
  max?: string
  /** Month and year dropdowns in the caption, from the earliest to the latest year (date of birth, spec M2-07). */
  pickYear?: boolean
  /** The month to open on while nothing is chosen, as `YYYY-MM-DD` (check-out opens on the check-in month). */
  month?: string
  /** The button, so react-hook-form can focus the field on an error (Controller's field.ref). */
  ref?: Ref<HTMLButtonElement>
  /** A disabled field cannot be opened (M1-06 "Not decided yet"). */
  disabled?: boolean
}

const TRIGGER =
  'flex h-11 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-input bg-card px-3.5 text-left text-base text-foreground transition-colors outline-none disabled:cursor-not-allowed disabled:opacity-50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 aria-expanded:border-ring aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[empty=true]:text-muted-foreground dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40'

/** "Check-in" → "Choose the check-in date"; "Start date" → "Choose the start date"; "Date of birth" as it is. */
const pickerLabel = (label: string) => {
  const name = label.toLowerCase()
  return /(^date|date$)/.test(name) ? `Choose the ${name}` : `Choose the ${name} date`
}

const MONTHS = Array.from({ length: 12 }, (_, month) => ({
  value: String(month),
  label: new Date(2000, month, 1).toLocaleString('en-US', { month: 'long' }),
}))

/** The newest year first, down to the earliest (spec M2-07: 2026 to 1900 for a date of birth). */
const yearsBetween = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => String(to - index)).map((year) => ({ value: year, label: year }))

const CAPTION_COMBOBOX = 'h-9 rounded-md px-2 text-sm'

type CaptionPartProps = { label: string; options: { value: string; label: string }[]; value: string }

/** One searchable caption dropdown with its hidden label ("Month" or "Year"). */
const CaptionPart = ({ label, options, value, onChange }: CaptionPartProps & { onChange: (value: string) => void }) => {
  const id = useId()
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Combobox
        label={label}
        options={options}
        value={value}
        onChange={onChange}
        control={{ id }}
        className={CAPTION_COMBOBOX}
      />
    </>
  )
}

/** The month caption with Month and Year dropdowns (mockup m2-12 date of birth) instead of the plain "March 1994". */
const DropdownCaption = ({ calendarMonth, displayIndex, ...props }: MonthCaptionProps) => {
  const { goToMonth, dayPickerProps } = useDayPicker()
  const shown = calendarMonth.date
  const first = dayPickerProps.startMonth?.getFullYear() ?? 1900
  const last = dayPickerProps.endMonth?.getFullYear() ?? new Date().getFullYear()
  return (
    <div {...props} data-index={displayIndex}>
      <div className="flex items-center gap-1">
        <CaptionPart
          label="Month"
          options={MONTHS}
          value={String(shown.getMonth())}
          onChange={(month) => goToMonth(new Date(shown.getFullYear(), Number(month), 1))}
        />
        <CaptionPart
          label="Year"
          options={yearsBetween(first, last)}
          value={String(shown.getFullYear())}
          onChange={(year) => goToMonth(new Date(Number(year), shown.getMonth(), 1))}
        />
      </div>
    </div>
  )
}

/**
 * A date field (spec M1-05 AC-7, Decision Q1; DESIGN.md Date Picker): a button that shows "Choose a date" or the date
 * as "November 20th, 2026", and opens the shadcn Calendar in a Popover. Never a native date input (STANDARDS 13.4),
 * whose text follows the browser. Days before `min` cannot be picked; picking a day closes the calendar.
 */
const DateField = (props: DateFieldProps) => {
  const { label, description, error, required, id, labelAside, value, onChange, min, max, pickYear, month, ref } = props
  const { disabled } = props
  const [isOpen, setOpen] = useState(false)
  const selected = dateFromCalendarDate(value) ?? undefined
  const earliest = dateFromCalendarDate(min ?? '') ?? undefined
  const latest = dateFromCalendarDate(max ?? '') ?? undefined
  const limits = [earliest && { before: earliest }, latest && { after: latest }].filter(Boolean) as Matcher[]
  const opening = dateFromCalendarDate(month ?? '') ?? earliest

  const pick = (date: Date | undefined) => {
    if (!date) return
    onChange(calendarDateFromDate(date))
    setOpen(false)
  }

  return (
    <FieldFrame
      label={label}
      description={description}
      error={error}
      required={required}
      id={id}
      labelAside={labelAside}
    >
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
              disabled={limits}
              startMonth={earliest}
              endMonth={latest}
              components={pickYear ? { MonthCaption: DropdownCaption } : undefined}
            />
          </PopoverContent>
        </Popover>
      )}
    </FieldFrame>
  )
}

export default DateField
