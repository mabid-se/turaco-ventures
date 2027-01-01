'use client'

import { Input } from '@/app/_components/ui/input'
import { cn } from '@/lib/utils'
import { Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

/** Searching asks the API this long after typing stops (spec M2-05 Data behavior). */
const SEARCH_PAUSE_MS = 500

type SearchBoxProps = {
  /** The box's accessible name ("Search leads"). */
  label: string
  placeholder: string
  /** The search the list shows now. */
  value: string
  /** The trimmed text; `replace` while typing, `push` on Enter, so Back skips the half-typed words. */
  onSearch: (q: string, how: 'push' | 'replace') => void
  /** Another width than the usual 18rem from 640 px. */
  className?: string
}

/**
 * A list's search box (spec M2-05 AC-4, M2-06 AC-3): it asks once typing stops for a moment, or at once on Enter,
 * never on each key.
 */
const SearchBox = ({ label, placeholder, value, onSearch, className }: SearchBoxProps) => {
  const [text, setText] = useState(value)
  const [seen, setSeen] = useState(value)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // A new search from outside (Back, Clear filters) replaces the text; the search typed here does not.
  if (value !== seen) {
    setSeen(value)
    if (value !== text.trim()) setText(value)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  const type = (next: string) => {
    setText(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => onSearch(next.trim(), 'replace'), SEARCH_PAUSE_MS)
  }
  const submit = () => {
    clearTimeout(timer.current)
    onSearch(text.trim(), 'push')
  }

  return (
    <div className={cn('relative w-full sm:w-72', className)}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        maxLength={100}
        value={text}
        onChange={(event) => type(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') submit()
        }}
        className="rounded-full pl-10"
      />
    </div>
  )
}

export default SearchBox
