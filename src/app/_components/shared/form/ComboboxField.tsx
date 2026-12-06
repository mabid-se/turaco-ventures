'use client'

import FieldFrame, { type FieldControlProps, type FieldFrameProps } from '@/app/_components/shared/form/FieldFrame'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/app/_components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/app/_components/ui/popover'
import { cn } from '@/lib/utils'
import { cva } from 'class-variance-authority'
import { Check, ChevronDown } from 'lucide-react'
import { type KeyboardEvent, type Ref, useId, useRef, useState } from 'react'

export type ComboOption = { value: string; label: string }
export type ComboGroup = { label: string; options: readonly ComboOption[] }
export type ComboOptions = readonly (ComboOption | ComboGroup)[]

/** A search box only from this many options (spec M2-13 Decision Q3). */
const SEARCH_FROM = 8

const trigger = cva(
  'flex h-11 min-w-0 cursor-pointer items-center gap-2 bg-card px-3.5 text-left text-base text-foreground transition-colors outline-none disabled:cursor-not-allowed disabled:opacity-50 data-[empty=true]:text-muted-foreground',
  {
    variants: {
      variant: {
        /** A field of its own: border, focus ring and invalid look. */
        field:
          'w-full rounded-md border border-input focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 aria-expanded:border-ring aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
        /** The first part of a joined box (the phone's country code): the box draws the border and the ring. */
        inset: 'h-full shrink-0 rounded-l-md border-r border-input',
      },
    },
    defaultVariants: { variant: 'field' },
  },
)

const isGroup = (option: ComboOption | ComboGroup): option is ComboGroup => 'options' in option
/** cmdk needs a non-empty item value; '' is a real choice here ("Let us choose"). */
const itemKey = (value: string) => `option:${value}`
/** "Trip (optional)" → "Search trip" (spec M2-13 UI text). */
const searchLabel = (label: string) => `Search ${label.replace(/\s*\(optional\)$/i, '').toLowerCase()}`

export type ComboboxProps = {
  /** The field's label: names the list and the search box. */
  label: string
  options: ComboOptions
  /** The chosen value; drive it with react-hook-form's Controller. */
  value: string
  onChange: (value: string) => void
  /** Shown, muted, while no option has the value. */
  placeholder?: string
  disabled?: boolean
  /** The trigger, so react-hook-form can focus the field on an error (Controller's field.ref). */
  ref?: Ref<HTMLButtonElement>
  /** The id and ARIA wiring from FieldFrame, the joined box's own, or a name for a box with no label ("Sort"). */
  control: Partial<FieldControlProps> & { 'aria-label'?: string }
  variant?: 'field' | 'inset'
  className?: string
}

/**
 * The searchable dropdown (spec M2-13, decision 34; mockups m2-10 and m2-12): a button that opens a list with a search
 * box (from 8 options), a check on the chosen option, and option groups. Short lists move to an option by its first
 * letter instead.
 */
export const Combobox = (props: ComboboxProps) => {
  const { label, options, value, onChange, placeholder, disabled, ref, control, variant, className } = props
  const [isOpen, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [active, setActive] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const contentId = useId()
  const all = options.flatMap((option) => (isGroup(option) ? option.options : [option]))
  const chosen = all.find((option) => option.value === value)
  const hasSearch = all.length >= SEARCH_FROM
  const query = search.trim().toLowerCase()
  const matches = (option: ComboOption) => option.label.toLowerCase().includes(query)

  const openChange = (next: boolean) => {
    setOpen(next)
    setSearch('')
    setActive(itemKey(chosen?.value ?? all[0]?.value ?? ''))
  }
  const pick = (option: ComboOption) => {
    onChange(option.value)
    setOpen(false)
  }
  /** Typing a letter in a short list moves to the next option that starts with it. */
  const jumpToLetter = (event: KeyboardEvent) => {
    if (hasSearch || event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
    const from = all.findIndex((option) => itemKey(option.value) === active) + 1
    const letter = event.key.toLowerCase()
    const next = [...all.slice(from), ...all.slice(0, from)].find((option) =>
      option.label.toLowerCase().startsWith(letter),
    )
    if (next) setActive(itemKey(next.value))
  }

  const item = (option: ComboOption) => (
    <CommandItem
      key={option.value}
      value={itemKey(option.value)}
      aria-checked={option.value === value}
      onSelect={() => pick(option)}
      className="font-normal"
    >
      <span className="min-w-0 flex-1">{option.label}</span>
      <Check
        className="size-4 shrink-0 text-primary opacity-0 group-aria-checked/command-item:opacity-100"
        aria-hidden="true"
      />
    </CommandItem>
  )

  return (
    <Popover open={isOpen} onOpenChange={openChange}>
      <PopoverTrigger asChild>
        <button
          ref={ref}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-controls={contentId}
          aria-expanded={isOpen}
          disabled={disabled}
          data-empty={!value}
          className={cn(trigger({ variant }), className)}
          {...control}
        >
          <span className="min-w-0 flex-1 truncate">{chosen?.label ?? placeholder}</span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        id={contentId}
        align="start"
        className="min-w-trigger gap-0 overflow-hidden p-0"
        onOpenAutoFocus={(event) => {
          if (hasSearch) return
          event.preventDefault()
          rootRef.current?.focus()
        }}
      >
        <Command
          ref={rootRef}
          label={searchLabel(label)}
          shouldFilter={false}
          loop
          value={active}
          onValueChange={setActive}
          onKeyDown={jumpToLetter}
          className="outline-none"
        >
          {hasSearch && (
            <CommandInput placeholder={searchLabel(label)} value={search} onValueChange={setSearch} className="h-12" />
          )}
          <CommandList label={label} className="max-h-72 p-1.5">
            <CommandEmpty>No matches</CommandEmpty>
            {options.map((option) => {
              if (!isGroup(option)) return matches(option) && item(option)
              const shown = option.options.filter(matches)
              if (shown.length === 0) return null
              return (
                <CommandGroup key={option.label} heading={option.label}>
                  {shown.map(item)}
                </CommandGroup>
              )
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

type ComboboxFieldProps = FieldFrameProps & Omit<ComboboxProps, 'control' | 'variant' | 'className'>

/** The searchable dropdown with label, description and inline error (spec M2-13; replaces the select fields). */
const ComboboxField = ({ description, error, required, id, labelAside, ...combobox }: ComboboxFieldProps) => (
  <FieldFrame
    label={combobox.label}
    description={description}
    error={error}
    required={required}
    id={id}
    labelAside={labelAside}
  >
    {(control) => <Combobox {...combobox} control={control} />}
  </FieldFrame>
)

export default ComboboxField
