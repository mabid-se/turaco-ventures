'use client'

import { SearchX } from 'lucide-react'
import Link from 'next/link'

import EmptyState from '@/app/_components/shared/EmptyState'
import { Button } from '@/app/_components/ui/button'
import { useCostView, useTripCosts } from '@/hooks/use-trip-costs'
import { ApiError } from '@/lib/api'
import { TRIPS_PAGE_LINK } from '@/lib/auth'

import CostsOverview from './CostsOverview'
import { CostsError, CostsLoading } from './CostsStates'
import VersionEditor from './VersionEditor'

type TripCostsProps = {
  tripId: string
  /** `?version=`: `new`, a version's id, or null for the cards. */
  initialVersion?: string | null
}

const TripNotFound = () => (
  <EmptyState
    icon={<SearchX />}
    title="Trip not found"
    description="It may be archived, or the address is wrong."
    action={
      <Button asChild variant="outline">
        <Link href={TRIPS_PAGE_LINK}>Back to trips</Link>
      </Button>
    }
  />
)

/** A trip's cost page (spec M9-01 AC-1, mockup `m9-01`): the cards, or one version in its form. */
const TripCosts = ({ tripId, initialVersion = null }: TripCostsProps) => {
  const costs = useTripCosts(tripId)
  const view = useCostView(initialVersion)

  if (costs.error instanceof ApiError && costs.error.status === 404) return <TripNotFound />
  // A refresh that fails keeps what is on the screen, so a form being typed is never lost.
  if (costs.isError && !costs.data) return <CostsError onRetry={() => void costs.refetch()} />
  if (!costs.data) return <CostsLoading />
  if (view.version) {
    return (
      <VersionEditor
        key={view.version}
        costs={costs.data}
        version={view.version}
        hasMoved={view.hasMoved}
        onClose={() => view.open(null)}
      />
    )
  }
  return <CostsOverview costs={costs.data} hasMoved={view.hasMoved} onOpen={view.open} />
}

export default TripCosts
