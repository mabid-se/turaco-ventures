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
import ArchiveHotelDialog from '@/app/admin/hotels/_components/ArchiveHotelDialog'
import { hotelDetailKey, useHotel } from '@/hooks/use-hotels'
import { ApiError } from '@/lib/api'
import { HOTELS_PAGE_LINK } from '@/lib/auth'
import { HOTELS_PAGE_LINK as PUBLIC_HOTELS_LINK } from '@/lib/constants'
import { addedByLine } from '@/lib/content-list'
import { formatDate } from '@/lib/format/formatDate'
import {
  type HotelDetail as Hotel,
  hotelDetailsLine,
  hotelGlanceLine,
  hotelHeaderLine,
  roomsSummary,
} from '@/lib/hotels'

import DetailsDialog from './DetailsDialog'
import { DetailsView, GlanceFacts, PhotosView } from './HotelFacts'
import RoomTypes from './RoomTypes'

type HotelDetailProps = {
  id: string
  /** The super admin and operations edit and archive; every other staff role only reads (spec M3-04 AC-11). */
  canEdit: boolean
  /** Only the super admin sees and sets cost prices (decision 30). */
  showCost: boolean
}

type DialogName = 'details' | 'photos' | 'archive'

export const BackLink = () => (
  <Link
    href={HOTELS_PAGE_LINK}
    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
  >
    <ArrowLeft aria-hidden="true" className="size-4" />
    Hotels
  </Link>
)

/** One hotel (spec M3-04 AC-4 to AC-11, mockup `m3-04`): loading, not found, the load error, or the page. */
const HotelDetail = ({ id, canEdit, showCost }: HotelDetailProps) => {
  const hotel = useHotel(id)

  if (hotel.error instanceof ApiError && hotel.error.status === 404) {
    return (
      <EmptyState
        icon={<SearchX />}
        title="Hotel not found"
        description="It may have been archived, or the link is wrong."
        action={
          <Button asChild variant="outline">
            <Link href={HOTELS_PAGE_LINK}>Back to hotels</Link>
          </Button>
        }
      />
    )
  }
  if (hotel.isError) {
    return (
      <ErrorState
        title="We could not load this hotel"
        message="We could not reach the server. Please try again in a minute."
        onRetry={() => void hotel.refetch()}
      />
    )
  }
  if (!hotel.data) {
    return (
      <div aria-busy="true" className="grid gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    )
  }
  return <HotelPage hotel={hotel.data} canEdit={canEdit} showCost={showCost} />
}

type HotelPageProps = { hotel: Hotel; canEdit: boolean; showCost: boolean }

const HotelPage = ({ hotel, canEdit, showCost }: HotelPageProps) => {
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
            <h1 className="text-h2">{hotel.name}</h1>
            {!canEdit && (
              <Badge variant="secondary">
                <Eye aria-hidden="true" />
                Read only
              </Badge>
            )}
          </div>
          <p className="mt-2 text-muted-foreground">
            {hotelHeaderLine(hotel)} · Changed {formatDate(hotel.updatedAt)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{addedByLine(hotel.createdBy)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <a href={PUBLIC_HOTELS_LINK} target="_blank" rel="noopener noreferrer">
              <ExternalLink aria-hidden="true" />
              View on website
            </a>
          </Button>
          {canEdit && (
            <Button type="button" variant="outline" aria-haspopup="dialog" onClick={() => setDialog('archive')}>
              <Archive aria-hidden="true" />
              Archive hotel
            </Button>
          )}
        </div>
      </header>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary={hotelGlanceLine(hotel)}>
          <GlanceFacts hotel={hotel} />
        </AtAGlance>
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-6">
          <FormSection
            id="panel-details"
            title="Details"
            line="What the hotel card shows, and the vendor behind it. Saved together with one Save."
            summary={hotelDetailsLine(hotel)}
            onEdit={editWith('details')}
          >
            <DetailsView hotel={hotel} />
          </FormSection>
          <FormSection
            id="panel-photos"
            title="Photos"
            line="In the order shown on the hotel card. The first is the cover."
            summary={`${hotel.images.length} photos`}
            onEdit={editWith('photos')}
          >
            <PhotosView hotel={hotel} />
          </FormSection>
          <FormSection
            id="panel-rooms"
            title="Room types and rates"
            line="Customer prices per room per night. Quotations use these rates."
            summary={roomsSummary(hotel)}
          >
            <RoomTypes hotel={hotel} canEdit={canEdit} showCost={showCost} />
          </FormSection>
        </div>
      </div>
      {canEdit && (
        <>
          <DetailsDialog hotel={hotel} open={dialog === 'details'} onOpenChange={openChange('details')} />
          <PhotoEditor
            open={dialog === 'photos'}
            kind="hotel"
            itemId={hotel.id}
            itemName={hotel.name}
            images={hotel.images}
            onOpenChange={openChange('photos')}
            onSaved={(images) =>
              client.setQueryData<Hotel>(hotelDetailKey(hotel.id), (old) => old && { ...old, images })
            }
          />
          <ArchiveHotelDialog
            hotel={hotel}
            open={dialog === 'archive'}
            onOpenChange={openChange('archive')}
            onArchived={() => router.push(HOTELS_PAGE_LINK)}
          />
        </>
      )}
    </>
  )
}

export default HotelDetail
