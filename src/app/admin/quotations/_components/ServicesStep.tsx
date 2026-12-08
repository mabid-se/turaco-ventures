'use client'

import { Button } from '@/app/_components/ui/button'
import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import { type ServiceKind, SERVICE_LABELS } from '@/lib/quotation-builder'
import { BedDouble, Car, Plus, Route } from 'lucide-react'
import type { ReactNode } from 'react'

import ServiceItem from './ServiceItem'

const KINDS: { kind: ServiceKind; icon: ReactNode }[] = [
  { kind: 'trip', icon: <Route aria-hidden="true" /> },
  { kind: 'hotel', icon: <BedDouble aria-hidden="true" /> },
  { kind: 'vehicle', icon: <Car aria-hidden="true" /> },
  { kind: 'extra', icon: <Plus aria-hidden="true" /> },
]

type AddServiceProps = { builder: QuotationBuilderState; onAdd?: (index: number, kind: ServiceKind) => void }

/** "Add a service": Trip, Hotel, Transport or Extra, off at 50 services (spec M4-03 AC-4, Data rules). */
export const AddService = ({ builder, onAdd }: AddServiceProps) => (
  <div role="group" aria-label="Add a service" className="flex flex-wrap items-center gap-2">
    <span aria-hidden="true" className="text-sm font-semibold text-muted-foreground">
      Add a service
    </span>
    {KINDS.map(({ kind, icon }) => (
      <Button
        key={kind}
        type="button"
        variant="outline"
        size="sm"
        disabled={!builder.canAddService}
        onClick={() => {
          const index = builder.addService(kind)
          onAdd?.(index, kind)
        }}
      >
        {icon}
        {SERVICE_LABELS[kind]}
      </Button>
    ))}
  </div>
)

/** The services, one open at a time (spec M4-03 AC-4). */
const ServicesList = ({ builder }: { builder: QuotationBuilderState }) => (
  <div className="flex flex-col gap-4">
    <ul className="flex flex-col gap-3">
      {builder.services.map((service, index) => (
        <ServiceItem key={service.id} builder={builder} index={index} />
      ))}
    </ul>
    <AddService builder={builder} />
  </div>
)

export default ServicesList
