'use client'

import { useQueryClient } from '@tanstack/react-query'
import { Archive, ArrowLeft, ExternalLink, Eye, SearchX } from 'lucide-react'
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
import ArchiveDestinationDialog from '@/app/admin/destinations/_components/ArchiveDestinationDialog'
import { destinationDetailKey, useDestination } from '@/hooks/use-destinations'
import { ApiError } from '@/lib/api'
import { DESTINATIONS_PAGE_LINK } from '@/lib/auth'
import { REGION_NAMES } from '@/lib/constants'
import {
  attractionsLine,
  type DestinationDetail as Destination,
  destinationDetailsLine,
  destinationGlanceLine,
} from '@/lib/destinations'
import { addedByLine } from '@/lib/content-list'
import { formatDate } from '@/lib/format/formatDate'

import Attractions from './Attractions'
import AttractionsDialog from './AttractionsDialog'
import { DetailsView, GlanceFacts, PhotosView } from './DestinationFacts'
import DetailsDialog from './DetailsDialog'

type DestinationDetailProps = {
  id: string
  /** The super admin and operations edit and archive; every other staff role only reads (spec M3-03 AC-12). */
  canEdit: boolean
}

type DialogName = 'details' | 'photos' | 'attractions' | 'archive'

export const BackLink = () => (
  <Link
    href={DESTINATIONS_PAGE_LINK}
    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
  >
    <ArrowLeft aria-hidden="true" className="size-4" />
    Destinations
  </Link>
)

/** One destination (spec M3-03 AC-9 to AC-12, mockup `m3-03`): loading, not found, the load error, or the page. */
const DestinationDetail = ({ id, canEdit }: DestinationDetailProps) => {
  const destination = useDestination(id)

  if (destination.error instanceof ApiError && destination.error.status === 404) {
    return (
      <EmptyState
        icon={<SearchX />}
        title="Destination not found"
        description="It may have been archived, or the link is wrong."
        action={
          <Button asChild variant="outline">
            <Link href={DESTINATIONS_PAGE_LINK}>Back to destinations</Link>
          </Button>
        }
      />
    )
  }
  if (destination.isError) {
    return (
      <ErrorState
        title="We could not load this destination"
        message="We could not reach the server. Please try again in a minute."
        onRetry={() => void destination.refetch()}
      />
    )
  }
  if (!destination.data) {
    return (
      <div aria-busy="true" className="grid gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    )
  }
  return <DestinationPage destination={destination.data} canEdit={canEdit} />
}

type DestinationPageProps = { destination: Destination; canEdit: boolean }

const DestinationPage = ({ destination, canEdit }: DestinationPageProps) => {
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
            <h1 className="text-h2">{destination.name}</h1>
            {!canEdit && (
              <Badge variant="secondary">
                <Eye aria-hidden="true" />
                Read only
              </Badge>
            )}
          </div>
          <p className="mt-2 text-muted-foreground">
            {REGION_NAMES[destination.region]} · Changed {formatDate(destination.updatedAt)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{addedByLine(destination.createdBy)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <a href={`/destinations/${destination.slug}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink aria-hidden="true" />
              View on website
            </a>
          </Button>
          {canEdit && (
            <Button type="button" variant="outline" aria-haspopup="dialog" onClick={() => setDialog('archive')}>
              <Archive aria-hidden="true" />
              Archive destination
            </Button>
          )}
        </div>
      </header>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary={destinationGlanceLine(destination)}>
          <GlanceFacts destination={destination} />
        </AtAGlance>
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-6">
          <FormSection
            id="panel-details"
            title="Details"
            line="What the destination page shows. Saved together with one Save."
            summary={destinationDetailsLine(destination)}
            onEdit={editWith('details')}
          >
            <DetailsView destination={destination} />
          </FormSection>
          <FormSection
            id="panel-photos"
            title="Photos"
            line="In the order shown on the page. The first is the cover on the card."
            summary={`${destination.images.length} photos`}
            onEdit={editWith('photos')}
          >
            <PhotosView destination={destination} />
          </FormSection>
          <FormSection
            id="panel-attractions"
            title="Attractions"
            line="Places to see, in the order shown on the page."
            summary={attractionsLine(destination.attractions.length)}
            onEdit={editWith('attractions')}
          >
            <Attractions attractions={destination.attractions} />
          </FormSection>
        </div>
      </div>
      {canEdit && (
        <>
          <DetailsDialog destination={destination} open={dialog === 'details'} onOpenChange={openChange('details')} />
          <PhotoEditor
            open={dialog === 'photos'}
            kind="destination"
            itemId={destination.id}
            itemName={destination.name}
            images={destination.images}
            onOpenChange={openChange('photos')}
            onSaved={(images) =>
              client.setQueryData<Destination>(destinationDetailKey(destination.id), (old) => old && { ...old, images })
            }
          />
          <AttractionsDialog
            destination={destination}
            open={dialog === 'attractions'}
            onOpenChange={openChange('attractions')}
          />
          <ArchiveDestinationDialog
            destination={destination}
            open={dialog === 'archive'}
            onOpenChange={openChange('archive')}
            onArchived={() => router.push(DESTINATIONS_PAGE_LINK)}
          />
        </>
      )}
    </>
  )
}

export default DestinationDetail
