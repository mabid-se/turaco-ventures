'use client'

import FilterChip, { type ChipOption } from '@/app/_components/shared/FilterChip'
import { Button } from '@/app/_components/ui/button'
import { type ContentCreator, UNKNOWN_CREATOR } from '@/lib/content-list'
import { type ChipFilter, chipLabel } from '@/lib/lead-inbox'

type Creators = { people: ContentCreator[]; failed: boolean; retry: () => void }

type AddedByChipProps = {
  value: ChipFilter
  onChange: (value: ChipFilter) => void
  /** The people who added an item of the list's kind, from its creators hook. */
  creators: Creators
}

const UNKNOWN = { value: UNKNOWN_CREATOR, label: 'Unknown' }

/**
 * The content lists' "Added by" chip (spec M3-10 AC-1 to AC-3): "Unknown" first, for items added before the API
 * recorded anyone, then the people by name. When the people cannot load, "Unknown" stays and "Try again" shows (AC-8).
 */
const AddedByChip = ({ value, onChange, creators }: AddedByChipProps) => {
  const people = creators.people.map((person) => ({ value: person.id, label: person.name }))
  const options: ChipOption[] = [UNKNOWN, ...people]
  const labels = Object.fromEntries(options.map((option) => [option.value, option.label]))

  return (
    <>
      <FilterChip
        name="Added by"
        label={chipLabel('Added by', value, labels)}
        searchLabel="Search the team"
        noMatch="No one matches"
        options={options}
        value={value}
        onChange={onChange}
      />
      {creators.failed && (
        <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          Could not load the team
          <Button type="button" variant="link" size="sm" onClick={creators.retry}>
            Try again
          </Button>
        </span>
      )}
    </>
  )
}

export default AddedByChip
