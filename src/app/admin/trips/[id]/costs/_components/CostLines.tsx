'use client'

import { Plus } from 'lucide-react'
import { useRef } from 'react'

import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import type { TripCostForm } from '@/hooks/use-trip-cost-form'
import { COST_LINE_TYPES, LINE_TYPES, MAX_COST_LINES } from '@/lib/trip-costs'

import CostLine from './CostLine'

/** The cost lines (spec M9-01 AC-3): "Add line" asks how the new line is counted. */
const CostLines = ({ cost }: { cost: TripCostForm }) => {
  const addButton = useRef<HTMLButtonElement>(null)
  const hasAdded = useRef(false)

  const remove = (index: number) => {
    cost.removeLine(index)
    addButton.current?.focus()
  }
  // The menu gives its focus back to "Add line"; after a pick it goes to the new line's name instead.
  const focusNewLine = (event: Event) => {
    if (!hasAdded.current) return
    hasAdded.current = false
    event.preventDefault()
    cost.form.setFocus(`lines.${cost.lines.length - 1}.label`)
  }

  return (
    <section aria-labelledby="cost-lines" className="rounded-2xl border bg-card text-card-foreground shadow-sm">
      <div className="px-4 pt-4 sm:px-6 sm:pt-6">
        <h2 id="cost-lines" className="font-sans text-lg font-semibold">
          Cost lines
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Up to 40. Per person lines count guests and staff, unless you tick &quot;Paying guests only&quot;.
        </p>
      </div>
      <ol aria-label="Cost lines" className="mt-2">
        {cost.lines.map((line, index) => (
          <CostLine key={line.rowId} cost={cost} index={index} onRemove={() => remove(index)} />
        ))}
      </ol>
      <div className="p-4 sm:px-6">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button ref={addButton} type="button" variant="outline" disabled={cost.lines.length >= MAX_COST_LINES}>
              <Plus aria-hidden="true" />
              Add line
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-72" onCloseAutoFocus={focusNewLine}>
            <DropdownMenuLabel>How is it counted?</DropdownMenuLabel>
            {COST_LINE_TYPES.map((type) => (
              <DropdownMenuItem
                key={type}
                className="flex min-h-11 flex-col items-start gap-0 px-3 py-2"
                onSelect={() => {
                  hasAdded.current = true
                  cost.addLine(type)
                }}
              >
                <span className="font-semibold">{LINE_TYPES[type].name}</span>
                <span className="text-muted-foreground">{LINE_TYPES[type].how}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </section>
  )
}

export default CostLines
