'use client'

import { SearchX } from 'lucide-react'

import EmptyState from '@/app/_components/shared/EmptyState'
import { Button } from '@/app/_components/ui/button'
import { useTrip } from '@/hooks/use-admin-trips'
import { useTripCost } from '@/hooks/use-trip-costs'
import { ApiError } from '@/lib/api'
import { inputFromVersion, newVersionInput, type TripCosts } from '@/lib/trip-costs'

import { CostsError, CostsLoading } from './CostsStates'
import VersionForm from './VersionForm'

type EditorProps = { costs: TripCosts; hasMoved: boolean; onClose: () => void }

const VersionNotFound = ({ onClose }: { onClose: () => void }) => (
  <EmptyState
    icon={<SearchX />}
    title="Version not found"
    description="It may be archived. The other versions are still here."
    action={
      <Button type="button" variant="outline" onClick={onClose}>
        Back to costs
      </Button>
    }
  />
)

/** A new version starts with the trip's departure cities, which only the trip itself has. */
const NewVersion = (props: EditorProps) => {
  const trip = useTrip(props.costs.tripId)
  if (trip.data) {
    const { departureCities } = trip.data
    return <VersionForm {...props} start={() => newVersionInput(props.costs.tripDays, departureCities)} />
  }
  if (trip.isError) return <CostsError onRetry={() => void trip.refetch()} />
  return <CostsLoading />
}

const SavedVersion = ({ id, ...props }: EditorProps & { id: string }) => {
  const version = useTripCost(id)
  if (version.data) {
    const { data } = version
    return <VersionForm {...props} version={data} start={() => inputFromVersion(data)} />
  }
  // The API answers 400 to an id that is not one, for example a cut link.
  if (version.error instanceof ApiError && [400, 404].includes(version.error.status))
    return <VersionNotFound onClose={props.onClose} />
  if (version.isError) return <CostsError onRetry={() => void version.refetch()} />
  return <CostsLoading />
}

/** One version in its form (spec M9-01 AC-3, AC-6): a new one, or a saved one by its id. */
const VersionEditor = ({ version, ...props }: EditorProps & { version: string }) =>
  version === 'new' ? <NewVersion {...props} /> : <SavedVersion {...props} id={version} />

export default VersionEditor
