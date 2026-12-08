'use client'

import { Button } from '@/app/_components/ui/button'
import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import { useServiceSummary } from '@/hooks/use-service-summary'
import { ChevronDown, Trash2 } from 'lucide-react'

import ServiceFields from './ServiceFields'

type ServiceItemProps = { builder: QuotationBuilderState; index: number }

/**
 * One service as a row that opens (spec M4-03 AC-4, mockup design D): its name, kind and counts, and its line total
 * or "Not priced yet"; open, its fields and "Remove service". One service is open at a time.
 */
const ServiceItem = ({ builder, index }: ServiceItemProps) => {
  const summary = useServiceSummary(builder, index)
  const isOpen = builder.openService === index
  const panelId = `service-${index}-fields`
  return (
    <li className="rounded-xl border bg-card">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => builder.toggleService(index)}
        className="group flex min-h-11 w-full items-center gap-3 rounded-xl p-4 text-left hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/35 focus-visible:outline-none"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{summary.title}</span>{' '}
          <span className="block text-sm text-muted-foreground">{summary.line}</span>
        </span>{' '}
        <span className="text-sm font-semibold tabular-nums">{summary.amount}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
        />
      </button>
      {isOpen && (
        <div
          id={panelId}
          className="flex flex-col gap-4 border-t p-4 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
        >
          <ServiceFields builder={builder} index={index} />
          <Button
            type="button"
            variant="ghost"
            className="w-fit text-destructive hover:text-destructive"
            onClick={() => builder.removeService(index)}
          >
            <Trash2 aria-hidden="true" />
            Remove service
          </Button>
        </div>
      )}
    </li>
  )
}

export default ServiceItem
