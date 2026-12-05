'use client'

import { Archive, BedDouble, ChevronDown, Ellipsis, Pencil, Plus } from 'lucide-react'
import { useId, useState } from 'react'

import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import { formatPKR } from '@/lib/format/formatPKR'
import { type HotelRate, type RoomType, roomTypeLine } from '@/lib/hotels'
import { rateLine } from '@/lib/rates'

type RoomTypeItemProps = {
  roomType: RoomType
  canEdit: boolean
  showCost: boolean
  onRename: () => void
  /** Archive the room type (no rate) or one of its rates. */
  onArchive: (rate?: HotelRate) => void
  /** "Add rate" (no rate) or a rate's Edit. */
  onRate: (rate?: HotelRate) => void
}

const ITEM = 'min-h-11 cursor-pointer gap-3 rounded-lg px-3 font-semibold'

/** "Rename or change guests" and "Archive room type" (mockup `m3-04` design C). */
const RoomTypeMenu = ({
  roomType,
  onRename,
  onArchive,
}: Pick<RoomTypeItemProps, 'roomType' | 'onRename' | 'onArchive'>) => (
  <DropdownMenu modal={false}>
    <DropdownMenuTrigger asChild>
      <Button type="button" variant="ghost" size="icon" aria-label={`Actions for ${roomType.name}`}>
        <Ellipsis aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-60 rounded-xl p-2">
      <DropdownMenuItem className={ITEM} onSelect={onRename}>
        <Pencil aria-hidden="true" />
        Rename or change guests
      </DropdownMenuItem>
      <DropdownMenuItem variant="destructive" className={ITEM} onSelect={() => onArchive()}>
        <Archive aria-hidden="true" />
        Archive room type
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)

type RateRowProps = Pick<RoomTypeItemProps, 'canEdit' | 'showCost' | 'onArchive' | 'onRate'> & { rate: HotelRate }

/** One rate: the price a night, when it is valid, its season and the cost price for the super admin. */
const RateRow = ({ rate, canEdit, showCost, onArchive, onRate }: RateRowProps) => {
  const price = formatPKR(rate.pricePerNight)
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <p className="font-semibold tabular-nums">
          {price} <span className="font-normal text-muted-foreground">a night</span>
        </p>
        <p className="text-sm text-muted-foreground">{rateLine(rate, showCost)}</p>
      </div>
      {canEdit && (
        <span className="inline-flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-haspopup="dialog"
            aria-label={`Change the ${price} rate`}
            onClick={() => onRate(rate)}
          >
            <Pencil aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-haspopup="dialog"
            aria-label={`Archive the ${price} rate`}
            className="text-destructive"
            onClick={() => onArchive(rate)}
          >
            <Archive aria-hidden="true" />
          </Button>
        </span>
      )}
    </li>
  )
}

/**
 * One room type (spec M3-04 AC-6, design C): "Deluxe double · Up to 2 guests · from PKR 9,500 a night · 2 rates",
 * opening to its rates; a room type without a rate says it is not quoted yet.
 */
const RoomTypeItem = (props: RoomTypeItemProps) => {
  const { roomType, canEdit, onRate } = props
  const [isOpen, setOpen] = useState(false)
  const panelId = useId()

  return (
    <li className="overflow-hidden rounded-xl border">
      <div className="flex items-center gap-2 pr-2">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setOpen((open) => !open)}
          className="group/rc flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 px-4 text-left"
        >
          <BedDouble aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{roomType.name}</span>{' '}
            <span className="block truncate text-sm text-muted-foreground">{roomTypeLine(roomType)}</span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-aria-expanded/rc:rotate-180 motion-reduce:transition-none"
          />
        </button>
        {canEdit && <RoomTypeMenu {...props} />}
      </div>
      <div
        id={panelId}
        data-state={isOpen ? 'open' : 'closed'}
        className="hidden border-t px-4 transition-opacity duration-300 data-[state=open]:block motion-reduce:transition-none starting:opacity-0"
      >
        {roomType.rates.length === 0 && (
          <p className="py-3 text-sm text-muted-foreground">
            No rate yet. Quotations and the website use a room type only once it has a rate.
          </p>
        )}
        <ul aria-label={`Rates for ${roomType.name}`} className="divide-y empty:hidden">
          {roomType.rates.map((rate) => (
            <RateRow key={rate.id} rate={rate} {...props} />
          ))}
        </ul>
        {canEdit && (
          <div className="border-t py-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-haspopup="dialog"
              aria-label={`Add rate for ${roomType.name}`}
              onClick={() => onRate()}
            >
              <Plus aria-hidden="true" />
              Add rate
            </Button>
          </div>
        )}
      </div>
    </li>
  )
}

export default RoomTypeItem
