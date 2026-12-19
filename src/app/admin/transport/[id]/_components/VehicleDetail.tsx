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
import ArchiveVehicleDialog from '@/app/admin/transport/_components/ArchiveVehicleDialog'
import { useVehicle, vehicleDetailKey } from '@/hooks/use-vehicles'
import { ApiError } from '@/lib/api'
import { TRANSPORT_PAGE_LINK } from '@/lib/auth'
import { TRANSPORT_PAGE_LINK as PUBLIC_TRANSPORT_LINK } from '@/lib/constants'
import { addedByLine } from '@/lib/content-list'
import { formatDate } from '@/lib/format/formatDate'
import {
  ratesSummary,
  type VehicleDetail as Vehicle,
  vehicleDetailsLine,
  vehicleGlanceLine,
  vehicleHeaderLine,
} from '@/lib/vehicles'

import DayRates from './DayRates'
import DetailsDialog from './DetailsDialog'
import { DetailsView, GlanceFacts, PhotosView } from './VehicleFacts'

type VehicleDetailProps = {
  id: string
  /** The super admin and operations edit and archive; every other staff role only reads (spec M3-05 AC-9). */
  canEdit: boolean
  /** Only the super admin sees and sets cost prices (decision 30). */
  showCost: boolean
}

type DialogName = 'details' | 'photos' | 'archive'

export const BackLink = () => (
  <Link
    href={TRANSPORT_PAGE_LINK}
    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
  >
    <ArrowLeft aria-hidden="true" className="size-4" />
    Transport
  </Link>
)

/** One vehicle (spec M3-05 AC-4 to AC-9, mockup `m3-05`): loading, not found, the load error, or the page. */
const VehicleDetail = ({ id, canEdit, showCost }: VehicleDetailProps) => {
  const vehicle = useVehicle(id)

  if (vehicle.error instanceof ApiError && vehicle.error.status === 404) {
    return (
      <EmptyState
        icon={<SearchX />}
        title="Vehicle not found"
        description="It may have been archived, or the link is wrong."
        action={
          <Button asChild variant="outline">
            <Link href={TRANSPORT_PAGE_LINK}>Back to transport</Link>
          </Button>
        }
      />
    )
  }
  if (vehicle.isError) {
    return (
      <ErrorState
        title="We could not load this vehicle"
        message="We could not reach the server. Please try again in a minute."
        onRetry={() => void vehicle.refetch()}
      />
    )
  }
  if (!vehicle.data) {
    return (
      <div aria-busy="true" className="grid gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    )
  }
  return <VehiclePage vehicle={vehicle.data} canEdit={canEdit} showCost={showCost} />
}

type VehiclePageProps = { vehicle: Vehicle; canEdit: boolean; showCost: boolean }

const VehiclePage = ({ vehicle, canEdit, showCost }: VehiclePageProps) => {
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
            <h1 className="text-h2">{vehicle.name}</h1>
            {!canEdit && (
              <Badge variant="secondary">
                <Eye aria-hidden="true" />
                Read only
              </Badge>
            )}
          </div>
          <p className="mt-2 text-muted-foreground">
            {vehicleHeaderLine(vehicle)} · Changed {formatDate(vehicle.updatedAt)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{addedByLine(vehicle.createdBy)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <a href={PUBLIC_TRANSPORT_LINK} target="_blank" rel="noopener noreferrer">
              <ExternalLink aria-hidden="true" />
              View on website
            </a>
          </Button>
          {canEdit && (
            <Button type="button" variant="outline" aria-haspopup="dialog" onClick={() => setDialog('archive')}>
              <Archive aria-hidden="true" />
              Archive vehicle
            </Button>
          )}
        </div>
      </header>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary={vehicleGlanceLine(vehicle)}>
          <GlanceFacts vehicle={vehicle} />
        </AtAGlance>
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-6">
          <FormSection
            id="panel-details"
            title="Details"
            line="What the vehicle card shows, and the vendor behind it. Saved together with one Save."
            summary={vehicleDetailsLine(vehicle)}
            onEdit={editWith('details')}
          >
            <DetailsView vehicle={vehicle} />
          </FormSection>
          <FormSection
            id="panel-photos"
            title="Photos"
            line="In the order shown on the vehicle card. The first is the cover."
            summary={`${vehicle.images.length} photos`}
            onEdit={editWith('photos')}
          >
            <PhotosView vehicle={vehicle} />
          </FormSection>
          <FormSection
            id="panel-rates"
            title="Day rates"
            line="Customer prices per day. Quotations use these rates."
            summary={ratesSummary(vehicle)}
          >
            <DayRates vehicle={vehicle} canEdit={canEdit} showCost={showCost} />
          </FormSection>
        </div>
      </div>
      {canEdit && (
        <>
          <DetailsDialog vehicle={vehicle} open={dialog === 'details'} onOpenChange={openChange('details')} />
          <PhotoEditor
            open={dialog === 'photos'}
            kind="vehicle"
            itemId={vehicle.id}
            itemName={vehicle.name}
            images={vehicle.images}
            onOpenChange={openChange('photos')}
            onSaved={(images) =>
              client.setQueryData<Vehicle>(vehicleDetailKey(vehicle.id), (old) => old && { ...old, images })
            }
          />
          <ArchiveVehicleDialog
            vehicle={vehicle}
            open={dialog === 'archive'}
            onOpenChange={openChange('archive')}
            onArchived={() => router.push(TRANSPORT_PAGE_LINK)}
          />
        </>
      )}
    </>
  )
}

export default VehicleDetail
