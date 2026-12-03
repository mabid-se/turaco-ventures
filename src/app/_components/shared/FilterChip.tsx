'use client'

import { Button } from '@/app/_components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/app/_components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/app/_components/ui/popover'
import { Ban, Check, ChevronDown, CirclePlus, X } from 'lucide-react'
import { useState } from 'react'

/** An option, with a muted hint after its name (a person's role). */
export type ChipOption = { value: string; label: string; hint?: string }
export type ChipGroup = { label: string; options: readonly ChipOption[] }
export type ChipOptions = readonly (ChipOption | ChipGroup)[]

/** The chosen values and whether the list keeps (include) or drops (exclude) them (decision 32). */
export type ChipValue = { values: string[]; mode: 'include' | 'exclude' }

type FilterChipProps = {
  /** The filter's name, for the list ("Source"). */
  name: string
  /** What the chip reads, worked out by the feature ("Source: Website +1", "Source: not Facebook"). */
  label: string
  searchLabel: string
  noMatch: string
  options: ChipOptions
  value: ChipValue
  onChange: (value: ChipValue) => void
  /** Offers the typed text as a value too ("Add \"sk\""), for a filter with no fixed list, such as a city. */
  allowTyped?: boolean
}

const isGroup = (option: ChipOption | ChipGroup): option is ChipGroup => 'options' in option
/** The chip's look: dashed (off), filled (in) or outlined in red (out). */
const PICK = { include: 'in', exclude: 'out' } as const
const MODES = [
  { mode: 'include', label: 'Include', Icon: Check },
  { mode: 'exclude', label: 'Exclude', Icon: Ban },
] as const

/**
 * A filter chip (spec M2-05 AC-5, mockup `m2-09` design A): dashed until set, then filled, or outlined in red when it
 * excludes. It opens a searchable list where several values can be ticked, with Include and Exclude, Clear and Done.
 */
const FilterChip = (props: FilterChipProps) => {
  const { name, label, searchLabel, noMatch, options, value, onChange, allowTyped = false } = props
  const [isOpen, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const matches = (option: ChipOption) => option.label.toLowerCase().includes(query)
  const pick = value.values.length === 0 ? 'off' : PICK[value.mode]
  const listed = options.flatMap((option) => (isGroup(option) ? option.options : [option]))
  const typed = allowTyped ? typedOptions(listed, value.values, search.trim()) : { picked: [], added: null }

  const toggle = (option: ChipOption) => {
    const has = value.values.includes(option.value)
    const values = has ? value.values.filter((item) => item !== option.value) : [...value.values, option.value]
    onChange({ ...value, values })
    if (option === typed.added) setSearch('')
  }
  const openChange = (next: boolean) => {
    setOpen(next)
    setSearch('')
  }

  const item = (option: ChipOption) => (
    <CommandItem
      key={option.value}
      value={`option:${option.value}`}
      aria-checked={value.values.includes(option.value)}
      onSelect={() => toggle(option)}
      className="font-normal"
    >
      <span
        aria-hidden="true"
        className="grid size-4 shrink-0 place-items-center rounded border border-input transition-colors group-aria-checked/command-item:border-primary group-aria-checked/command-item:bg-primary group-aria-checked/command-item:text-primary-foreground motion-reduce:transition-none"
      >
        <Check className="size-3 opacity-0 group-aria-checked/command-item:opacity-100" />
      </span>
      <span className="min-w-0 flex-1">{option.label}</span>
      {option.hint && <span className="text-xs text-muted-foreground">{option.hint}</span>}
    </CommandItem>
  )

  return (
    <Popover open={isOpen} onOpenChange={openChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          data-pick={pick}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-input px-4 text-sm font-semibold text-muted-foreground transition hover:bg-accent hover:text-accent-foreground active:scale-95 aria-expanded:bg-accent data-[pick=in]:border-solid data-[pick=in]:border-transparent data-[pick=in]:bg-secondary data-[pick=in]:text-secondary-foreground data-[pick=out]:border-solid data-[pick=out]:border-destructive data-[pick=out]:text-destructive motion-reduce:transition-none"
        >
          <CirclePlus aria-hidden="true" className="size-4 shrink-0 data-[pick=in]:hidden" data-pick={pick} />
          <span className="max-w-56 truncate">{label}</span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={name}
        className="w-72 origin-top gap-0 overflow-hidden p-0 duration-150 motion-reduce:animate-none"
      >
        <Command label={searchLabel} shouldFilter={false} loop className="outline-none">
          <CommandInput placeholder={searchLabel} value={search} onValueChange={setSearch} className="h-12" />
          <div role="group" aria-label="Include or exclude" className="flex gap-1 border-b p-1.5">
            {MODES.map(({ mode, label: modeLabel, Icon }) => (
              <button
                key={mode}
                type="button"
                aria-pressed={value.mode === mode}
                onClick={() => onChange({ ...value, mode })}
                className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-secondary aria-pressed:text-secondary-foreground motion-reduce:transition-none"
              >
                <Icon aria-hidden="true" className="size-4" />
                {modeLabel}
              </button>
            ))}
          </div>
          <CommandList label={name} className="max-h-72 p-1.5">
            <CommandEmpty>{noMatch}</CommandEmpty>
            {typed.picked.map(item)}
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
            {typed.added && item(typed.added)}
          </CommandList>
        </Command>
        <div className="flex justify-end gap-2 border-t p-2">
          <Button type="button" variant="ghost" onClick={() => onChange({ values: [], mode: 'include' })}>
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

/**
 * The typed values already picked (so they can be unticked) and the "Add" option for the search text, unless that text
 * is already a listed or picked value (any case).
 */
function typedOptions(listed: ChipOption[], values: string[], text: string) {
  const known = (candidate: string) => listed.some((option) => option.value.toLowerCase() === candidate.toLowerCase())
  const picked = values.filter((value) => !known(value)).map((value) => ({ value, label: value }))
  const isNew = text && !known(text) && !values.some((value) => value.toLowerCase() === text.toLowerCase())
  return { picked, added: isNew ? { value: text, label: `Add "${text}"` } : null }
}

/** "Clear filters" beside a list's filters, shown once anything is set (spec M2-05 AC-4, M2-06 AC-3). */
export const ClearFilters = ({ onClear }: { onClear: () => void }) => (
  <button
    type="button"
    onClick={onClear}
    className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted-foreground transition hover:bg-accent hover:text-foreground motion-reduce:transition-none starting:opacity-0"
  >
    <X aria-hidden="true" className="size-4" />
    Clear filters
  </button>
)

export default FilterChip
