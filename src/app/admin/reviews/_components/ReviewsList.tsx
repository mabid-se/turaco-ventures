'use client'

import FilterChip, { ClearFilters } from '@/app/_components/shared/FilterChip'
import { Badge } from '@/app/_components/ui/badge'
import ContentResults, { type ContentTexts } from '@/app/admin/_components/ContentList/ContentResults'
import { useAdminReviewList } from '@/hooks/use-admin-reviews'
import { useTripOptions } from '@/hooks/use-admin-trips'
import { canSee, type Role } from '@/lib/auth'
import { clearedContentList, type ContentListState, isContentFiltered, setOpenIdInUrl } from '@/lib/content-list'
import { chipLabel } from '@/lib/lead-inbox'
import { ADMIN_REVIEW_CHIPS, REVIEW_STATUS_BADGES } from '@/lib/review'
import { Eye, Star } from 'lucide-react'
import { useState } from 'react'

import ReviewRows from './ReviewRows'
import ReviewSheet from './ReviewSheet'

type State = ContentListState<typeof ADMIN_REVIEW_CHIPS>

const STATUS_LABELS = Object.fromEntries(Object.entries(REVIEW_STATUS_BADGES).map(([key, badge]) => [key, badge.label]))
const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))
const FEATURED_LABELS = { true: 'Featured', false: 'Not featured' }
const FEATURED_OPTIONS = Object.entries(FEATURED_LABELS).map(([value, label]) => ({ value, label }))

const TEXTS: ContentTexts = {
  loadError: 'We could not load the reviews',
  noMatch: 'No reviews match',
  noMatchHint: 'Try other filters, or clear them.',
  none: 'No reviews yet',
  noneHint: 'Customers write them from My reviews or a trip page. New ones wait here for a check.',
  noneIcon: <Star />,
}

type FiltersProps = { state: State; onChange: (state: State) => void }

/** The Status, Trip and Featured chips (AC-3); the API has no exclude for trips, so the Trip chip only includes. */
const ReviewFilters = ({ state, onChange }: FiltersProps) => {
  const { trips } = useTripOptions()
  const tripLabels = Object.fromEntries(trips.map((trip) => [trip.id, trip.title]))
  const change = (chips: Partial<State['chips']>) =>
    onChange({ ...state, chips: { ...state.chips, ...chips }, page: 1 })
  const { status, tripId, featured } = state.chips
  return (
    <form
      role="search"
      aria-label="Filter reviews"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <FilterChip
        name="Status"
        label={chipLabel('Status', status, STATUS_LABELS)}
        searchLabel="Search statuses"
        noMatch="No statuses match"
        options={STATUS_OPTIONS}
        value={status}
        onChange={(chip) => change({ status: chip })}
      />
      <FilterChip
        name="Trip"
        label={chipLabel('Trip', tripId, tripLabels)}
        searchLabel="Search trips"
        noMatch="No trips match"
        options={trips.map((trip) => ({ value: trip.id, label: trip.title }))}
        value={tripId}
        onChange={(chip) => change({ tripId: { ...chip, mode: 'include' } })}
      />
      <FilterChip
        name="Featured"
        label={chipLabel('Featured', featured, FEATURED_LABELS)}
        searchLabel="Search"
        noMatch="No match"
        options={FEATURED_OPTIONS}
        value={featured}
        onChange={(chip) => change({ featured: chip })}
      />
      {isContentFiltered(state) && <ClearFilters onClear={() => onChange(clearedContentList(state))} />}
    </form>
  )
}

type ReviewsListProps = { initial: State; role: Role; openId?: string | null }

/**
 * `/admin/reviews` (spec M5-08 AC-2 to AC-4, AC-8, AC-9, mockup `m5-08`): every review, newest first, with the
 * waiting count; a row opens its side sheet, which uses the row (there is no single-review read).
 */
const ReviewsList = ({ initial, role, openId = null }: ReviewsListProps) => {
  const reviews = useAdminReviewList(initial)
  const { state, update, waiting, list } = reviews
  const [open, setOpen] = useState(openId)
  const show = (id: string | null) => {
    setOpen(id)
    setOpenIdInUrl(id)
  }
  const openReview = list.data && (list.data.data.find((review) => review.id === open) ?? null)

  return (
    <>
      <div>
        <h1 className="flex flex-wrap items-center gap-3 text-h2">
          Reviews
          {!canSee(role, 'review-moderation') && (
            <Badge variant="secondary">
              <Eye aria-hidden="true" />
              Read only
            </Badge>
          )}
        </h1>
        {waiting !== undefined && (
          <p className="mt-2 text-muted-foreground">
            <strong className="font-semibold text-foreground">{waiting} waiting</strong> · newest first. Only published
            reviews show on the website; featured ones also show on the home page.
          </p>
        )}
      </div>
      <div className="mt-6 rounded-2xl border bg-card text-card-foreground shadow-sm">
        <ReviewFilters state={state} onChange={update} />
        <ContentResults content={reviews} texts={TEXTS} canEdit={false} add={{ label: '', href: '' }}>
          {(rows) => <ReviewRows {...rows} onOpen={show} />}
        </ContentResults>
      </div>
      {open && <ReviewSheet key={open} review={openReview} role={role} onClose={() => show(null)} />}
    </>
  )
}

export default ReviewsList
