import { ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import SegmentedControl from '@/app/_components/shared/SegmentedControl'
import { Button } from '@/app/_components/ui/button'
import { clearedContentList, type ContentListState, isContentFiltered } from '@/lib/content-list'
import type { GalleryChips } from '@/lib/gallery'
import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'

const TYPES = [
  { value: '', label: 'All' },
  { value: 'photo', label: 'Photos' },
  { value: 'video', label: 'Videos' },
] as const
const USES = [
  { value: '', label: 'All' },
  { value: 'true', label: 'Used' },
  { value: 'false', label: 'Not used' },
] as const
const HIDDEN = [
  { value: '', label: 'Shown' },
  { value: 'true', label: 'Hidden' },
] as const

type State = ContentListState<GalleryChips>
type GalleryFiltersProps = {
  state: State
  canHide: boolean
  onChange: (state: State, how?: 'push' | 'replace') => void
}

/** The search and three filters of one value each (spec M9-04 AC-2, AC-6); on a phone "Filters" opens them. */
const GalleryFilters = ({ state, canHide, onChange }: GalleryFiltersProps) => {
  const [isOpen, setOpen] = useState(false)
  const valueOf = (key: keyof GalleryChips) => state.chips[key].values[0] ?? ''
  const set = (key: keyof GalleryChips) => (value: string) =>
    onChange({
      ...state,
      page: 1,
      chips: { ...state.chips, [key]: { values: value ? [value] : [], mode: 'include' } },
    })

  return (
    <form
      role="search"
      aria-label="Filter the gallery"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4 sm:px-5"
    >
      <SearchBox
        label="Search the gallery"
        placeholder="Caption or page name"
        value={state.q}
        onSearch={(q, how) => onChange({ ...state, q, page: 1 }, how)}
        className="min-w-0 flex-1 sm:flex-none"
      />
      <Button
        type="button"
        variant="outline"
        aria-expanded={isOpen}
        aria-controls="gallery-filters"
        onClick={() => setOpen(!isOpen)}
        className="aria-expanded:bg-accent sm:hidden"
      >
        <SlidersHorizontal aria-hidden="true" />
        Filters
      </Button>
      <div
        id="gallery-filters"
        data-open={isOpen}
        className="hidden w-full flex-wrap gap-2 data-[open=true]:flex sm:flex sm:w-auto"
      >
        <SegmentedControl label="Type" options={TYPES} value={valueOf('type')} onChange={set('type')} />
        <SegmentedControl label="Use" options={USES} value={valueOf('used')} onChange={set('used')} />
        {canHide && (
          <SegmentedControl label="Hidden files" options={HIDDEN} value={valueOf('hidden')} onChange={set('hidden')} />
        )}
      </div>
      {isContentFiltered(state) && <ClearFilters onClear={() => onChange(clearedContentList(state))} />}
    </form>
  )
}

export default GalleryFilters
