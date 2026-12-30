'use client'

import { ArrowDown, ArrowUp, Ellipsis, Trash2 } from 'lucide-react'

import CheckboxField from '@/app/_components/shared/form/CheckboxField'
import TextField from '@/app/_components/shared/form/TextField'
import MoneyText from '@/app/_components/shared/MoneyText'
import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import type { TripCostForm } from '@/hooks/use-trip-cost-form'
import { isPersonLine, LINE_TYPES } from '@/lib/trip-costs'

import { CountField, RupeesField } from './CostFields'

type CostLineProps = { cost: TripCostForm; index: number; onRemove: () => void }

const LineMenu = ({ cost, index, onRemove, name }: CostLineProps & { name: string }) => (
  <DropdownMenu modal={false}>
    <DropdownMenuTrigger asChild>
      <Button type="button" variant="ghost" size="icon" aria-label={`Move or remove ${name}`}>
        <Ellipsis aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-44">
      <DropdownMenuItem disabled={index === 0} onSelect={() => cost.moveLine(index, index - 1)} className="min-h-11">
        <ArrowUp aria-hidden="true" />
        Move up
      </DropdownMenuItem>
      <DropdownMenuItem
        disabled={index === cost.lines.length - 1}
        onSelect={() => cost.moveLine(index, index + 1)}
        className="min-h-11"
      >
        <ArrowDown aria-hidden="true" />
        Move down
      </DropdownMenuItem>
      <DropdownMenuItem variant="destructive" onSelect={onRemove} className="min-h-11">
        <Trash2 aria-hidden="true" />
        Remove
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)

/** The API's total for the line, dimmed while it does not belong to what is typed. */
const LineTotal = ({ cost, total }: { cost: TripCostForm; total?: number }) => (
  <div className="order-last flex w-full items-baseline justify-between gap-2 sm:order-0 sm:grid sm:w-28 sm:shrink-0 sm:grid-cols-1 sm:gap-2 sm:text-right">
    <span className="text-sm font-semibold text-muted-foreground">Total</span>
    <span
      data-results={cost.results.state}
      className="font-semibold opacity-50 transition-opacity data-[results=ready]:opacity-100 motion-reduce:transition-none sm:pt-2.5"
    >
      {total === undefined && <span className="text-sm text-muted-foreground">No total yet</span>}
      {total !== undefined && <MoneyText amount={total} />}
    </span>
  </div>
)

/** One cost line (spec M9-01 AC-3, AC-4): its name, the fields of its type, the API's total and how it is counted. */
const CostLine = ({ cost, index, onRemove }: CostLineProps) => {
  const { form, errorOf, values, results } = cost
  const line = values.lines[index]
  if (!line) return null
  const { name: typeName, how, price, count } = LINE_TYPES[line.type]
  const priced = results.priced?.lines[line.key]
  const name = line.label.trim()
  // The old calculation would be wrong beside a changed field, so the words stand in until the next answer.
  const howCounted = (results.state === 'ready' && priced?.how) || how

  return (
    <li className="border-b px-4 py-4 transition-opacity duration-300 motion-reduce:transition-none sm:px-6 starting:opacity-0">
      <div role="group" aria-label={name || 'New line'}>
        <div className="flex flex-wrap items-start gap-3 sm:flex-nowrap">
          <div className="min-w-0 flex-1">
            <TextField
              label={typeName}
              aria-label={`Line name, ${typeName}`}
              placeholder="Name of the line"
              autoComplete="off"
              maxLength={100}
              error={errorOf(`lines.${index}.label`)}
              {...form.register(`lines.${index}.label`)}
            />
          </div>
          <div className="order-last flex w-full gap-3 sm:order-0 sm:w-auto">
            {price && (
              <div className="min-w-0 flex-1 sm:w-40 sm:flex-none">
                <RupeesField
                  label={price}
                  error={errorOf(`lines.${index}.price`)}
                  {...form.register(`lines.${index}.price`)}
                />
              </div>
            )}
            {count && (
              <div data-alone={!price} className="min-w-0 flex-1 sm:w-20 sm:flex-none sm:data-[alone=true]:w-40">
                <CountField
                  label={count.label}
                  error={errorOf(`lines.${index}.${count.field}`)}
                  {...form.register(`lines.${index}.${count.field}`)}
                />
              </div>
            )}
          </div>
          <LineTotal cost={cost} total={priced?.total} />
          <div className="shrink-0 pt-7">
            <LineMenu cost={cost} index={index} onRemove={onRemove} name={name || 'the new line'} />
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
          <p className="text-sm text-muted-foreground">{howCounted}</p>
          {isPersonLine(line.type) && (
            <CheckboxField label="Paying guests only" {...form.register(`lines.${index}.payingGuestsOnly`)} />
          )}
        </div>
      </div>
    </li>
  )
}

export default CostLine
