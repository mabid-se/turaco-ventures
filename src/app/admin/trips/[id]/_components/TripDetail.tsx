'use client'

import { useQueryClient } from '@tanstack/react-query'
import { Archive, ArrowLeft, ExternalLink, Eye, SearchX, Wallet } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import AtAGlance from '@/app/admin/_components/FormPage/AtAGlance'
import FormSection from '@/app/admin/_components/FormPage/FormSection'
import PhotoEditor from '@/app/admin/_components/PhotoEditor'
import ArchiveTripDialog from '@/app/admin/trips/_components/ArchiveTripDialog'
import { tripDetailKey, useTrip } from '@/hooks/use-admin-trips'
import { ApiError } from '@/lib/api'
import { tripCostsLink, TRIPS_PAGE_LINK } from '@/lib/auth'
import { tripDetailLink } from '@/lib/constants'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { addedByLine } from '@/lib/content-list'
import { formatDate } from '@/lib/format/formatDate'
import { type TripDetail as Trip, tripDetailsLine, tripGlanceLine, tripHeaderLine } from '@/lib/trips-admin'

import Departures from './Departures'
import DetailsDialog from './DetailsDialog'
import Inclusions from './Inclusions'
import Itinerary from './Itinerary'
import { DetailsView, GlanceFacts, PhotosView } from './TripFacts'

type TripDetailProps = {
  id: string
  /** The super admin and operations edit and archive; every other staff role only reads (spec M3-06 AC-9). */
  canEdit: boolean
  /** Only the super admin sees what a trip costs (spec M9-01 AC-10). */
  canSeeCosts?: boolean
}

type DialogName = 'details' | 'photos' | 'archive'

export const BackLink = () => (
  <Link
    href={TRIPS_PAGE_LINK}
    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
  >
    <ArrowLeft aria-hidden="true" className="size-4" />
    Trips
  </Link>
)

/** One trip (spec M3-06 AC-4 to AC-9, M3-07, mockup `m3-06`): loading, not found, the load error, or the page. */
const TripDetail = ({ id, canEdit, canSeeCosts = false }: TripDetailProps) => {
  const trip = useTrip(id)

  if (trip.error instanceof ApiError && trip.error.status === 404) {
    return (
      <EmptyState
        icon={<SearchX />}
        title="Trip not found"
        description="It may have been archived, or the link is wrong."
        action={
          <Button asChild variant="outline">
            <Link href={TRIPS_PAGE_LINK}>Back to trips</Link>
          </Button>
        }
      />
    )
  }
  if (trip.isError) {
    return (
      <ErrorState
        title="We could not load this trip"
        message="We could not reach the server. Please try again in a minute."
        onRetry={() => void trip.refetch()}
      />
    )
  }
  if (!trip.data) {
    return (
      <div aria-busy="true" className="grid gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    )
  }
  return <TripPage trip={trip.data} canEdit={canEdit} canSeeCosts={canSeeCosts} />
}

type TripPageProps = { trip: Trip; canEdit: boolean; canSeeCosts: boolean }

const TripPage = ({ trip, canEdit, canSeeCosts }: TripPageProps) => {
  const router = useRouter()
  const client = useQueryClient()
  const [dialog, setDialog] = useState<DialogName | null>(null)
  const openChange = (which: DialogName) => (open: boolean) => setDialog(open ? which : null)
  const editWith = (which: DialogName) => (canEdit ? () => setDialog(which) : undefined)

  return (
    <>
      <BackLink />
      <header className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-h2">{trip.title}</h1>
            {!canEdit && (
              <Badge variant="secondary">
                <Eye aria-hidden="true" />
                Read only
              </Badge>
            )}
          </div>
          <p className="mt-2 text-muted-foreground">
            {tripHeaderLine(trip)} · Changed {formatDate(trip.updatedAt)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{addedByLine(trip.createdBy)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canSeeCosts && (
            <Button asChild variant="outline">
              <Link href={tripCostsLink(trip.slug)}>
                <Wallet aria-hidden="true" />
                Costs
              </Link>
            </Button>
          )}
          {trip.isPublished && (
            <Button asChild variant="outline">
              <a href={tripDetailLink(trip.slug)} target="_blank" rel="noopener noreferrer">
                <ExternalLink aria-hidden="true" />
                View on website
              </a>
            </Button>
          )}
          {canEdit && (
            <Button type="button" variant="outline" aria-haspopup="dialog" onClick={() => setDialog('archive')}>
              <Archive aria-hidden="true" />
              Archive trip
            </Button>
          )}
        </div>
      </header>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary={tripGlanceLine(trip, pakistanToday())}>
          <GlanceFacts trip={trip} />
        </AtAGlance>
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-6">
          <FormSection
            id="panel-details"
            title="Details"
            line="What the trip card and page show. Saved together with one Save."
            summary={tripDetailsLine(trip)}
            onEdit={editWith('details')}
          >
            <DetailsView trip={trip} />
          </FormSection>
          <FormSection
            id="panel-photos"
            title="Photos"
            line="In the order shown on the trip page. The first is the cover."
            summary={`${trip.images.length} photos`}
            onEdit={editWith('photos')}
          >
            <PhotosView trip={trip} />
          </FormSection>
          <Itinerary trip={trip} canEdit={canEdit} />
          <Inclusions trip={trip} canEdit={canEdit} />
          <Departures trip={trip} canEdit={canEdit} />
        </div>
      </div>
      {canEdit && (
        <>
          <DetailsDialog trip={trip} open={dialog === 'details'} onOpenChange={openChange('details')} />
          <PhotoEditor
            open={dialog === 'photos'}
            kind="trip"
            itemId={trip.id}
            itemName={trip.title}
            images={trip.images}
            onOpenChange={openChange('photos')}
            onSaved={(images) => client.setQueryData<Trip>(tripDetailKey(trip.id), (old) => old && { ...old, images })}
          />
          <ArchiveTripDialog
            trip={trip}
            open={dialog === 'archive'}
            onOpenChange={openChange('archive')}
            onArchived={() => router.push(TRIPS_PAGE_LINK)}
          />
        </>
      )}
    </>
  )
}

export default TripDetail
