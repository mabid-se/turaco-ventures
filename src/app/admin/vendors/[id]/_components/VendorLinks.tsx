'use client'

import FormAlert from '@/app/_components/shared/FormAlert'
import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { useLinkChange, useLinkOptions } from '@/hooks/use-vendor-links'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { HOTELS_PAGE_LINK, TRANSPORT_PAGE_LINK } from '@/lib/auth'
import { type LinkKind, linkOptionsOf, moveWarning, type VendorDetail, type VendorType } from '@/lib/vendors'
import { BedDouble, CarFront, Link2, TriangleAlert, X } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'sonner'

/** The words and links of each kind (mockup `m3-02`, Hotels and vehicles). */
const KINDS = {
  hotel: {
    title: 'Hotels',
    type: 'hotel',
    typeName: 'Hotel',
    field: 'Link a hotel',
    placeholder: 'Choose a hotel',
    button: 'Link hotel',
    none: 'No hotels linked.',
    hint: 'Hotels linked to another vendor move to this one.',
    linked: 'Hotel linked',
    unlinked: 'Hotel unlinked',
    page: HOTELS_PAGE_LINK,
    icon: BedDouble,
  },
  vehicle: {
    title: 'Vehicles',
    type: 'transport',
    typeName: 'Transport',
    field: 'Link a vehicle',
    placeholder: 'Choose a vehicle',
    button: 'Link vehicle',
    none: 'No vehicles linked.',
    hint: 'Vehicles linked to another vendor move to this one.',
    linked: 'Vehicle linked',
    unlinked: 'Vehicle unlinked',
    page: TRANSPORT_PAGE_LINK,
    icon: CarFront,
  },
} as const satisfies Record<LinkKind, { type: VendorType } & Record<string, unknown>>

type GroupProps = { kind: LinkKind; vendor: VendorDetail; canEdit: boolean }

/** The pick list, the move warning and "Link hotel" or "Move and link" (AC-1 to AC-3, AC-5). */
const LinkPicker = ({ kind, vendor }: Omit<GroupProps, 'canEdit'>) => {
  const words = KINDS[kind]
  const [chosen, setChosen] = useState('')
  const options = useLinkOptions(kind)
  const change = useLinkChange(kind)
  const choices = linkOptionsOf(options.data ?? [], vendor.id)
  const picked = choices.find((option) => option.value === chosen)
  const failure = vendorFailureOf(change.error) ?? (options.isError ? vendorFailureOf(options.error) : null)

  const link = () => {
    if (!picked) return
    change.mutate(
      { id: picked.value, vendorId: vendor.id },
      {
        onSuccess: () => {
          toast.success(words.linked, { description: `${picked.name} now belongs to this vendor.` })
          setChosen('')
          change.reset()
        },
      },
    )
  }

  return (
    <div className="mt-3 grid gap-2">
      <ComboboxField
        label={words.field}
        description={words.hint}
        options={choices}
        value={chosen}
        onChange={setChosen}
        placeholder={words.placeholder}
      />
      {picked?.movesFrom && (
        <div role="status" className="flex items-start gap-2 rounded-lg border bg-muted/40 p-3 text-sm">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
          <p>{moveWarning(picked)}</p>
        </div>
      )}
      {failure && <FormAlert>{failure}</FormAlert>}
      <div className="flex justify-end">
        <Button
          type="button"
          variant="secondary"
          disabled={!picked || change.isPending}
          aria-busy={change.isPending || undefined}
          onClick={link}
        >
          <Link2 aria-hidden="true" />
          {(change.isPending && 'Linking') || (picked?.movesFrom && 'Move and link') || words.button}
        </Button>
      </div>
    </div>
  )
}

/** One kind's linked items, each with Unlink for editors, then the picker (AC-4, AC-5). */
const LinkGroup = ({ kind, vendor, canEdit }: GroupProps) => {
  const words = KINDS[kind]
  const Icon = words.icon
  const items = kind === 'hotel' ? vendor.hotels : vendor.vehicles
  const unlink = useLinkChange(kind)
  const hasType = vendor.types.includes(words.type)

  const remove = (item: { id: string; name: string }) =>
    unlink.mutate(
      { id: item.id, vendorId: null },
      { onSuccess: () => toast.success(words.unlinked, { description: `${item.name} has no vendor now.` }) },
    )

  return (
    <div className="min-w-0">
      <h3 className="flex items-center gap-2 font-sans text-base font-semibold">
        <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
        {words.title} <Badge variant="secondary">{items.length}</Badge>
      </h3>
      {items.length === 0 && <p className="mt-3 text-sm text-muted-foreground">{words.none}</p>}
      {items.length > 0 && (
        <ul className="mt-3 grid gap-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex min-h-11 items-center justify-between gap-2 rounded-lg border py-1 pr-1 pl-3"
            >
              <Link
                href={`${words.page}/${item.slug}`}
                className="min-w-0 truncate text-sm font-semibold hover:underline"
              >
                {item.name}
              </Link>
              {canEdit && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  disabled={unlink.isPending}
                  aria-label={`Unlink ${item.name}`}
                  onClick={() => remove(item)}
                >
                  <X aria-hidden="true" />
                  Unlink
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {unlink.error && <FormAlert>{vendorFailureOf(unlink.error)}</FormAlert>}
      {canEdit && hasType && <LinkPicker kind={kind} vendor={vendor} />}
      {canEdit && !hasType && (
        <p className="mt-3 text-sm text-muted-foreground">
          Add the {words.typeName} type in Details to link this vendor&apos;s {words.title.toLowerCase()} here.
        </p>
      )}
    </div>
  )
}

/** "Hotels and vehicles" (spec M3-02b AC-1 to AC-5, mockup `m3-02`): linked here or on the hotel or vehicle page. */
const VendorLinks = ({ vendor, canEdit }: Omit<GroupProps, 'kind'>) => (
  <div className="grid gap-6">
    {vendor.hotels.length === 0 && vendor.vehicles.length === 0 && (
      <p className="text-sm text-muted-foreground">No hotels or vehicles linked yet.</p>
    )}
    <div className="grid gap-6 sm:grid-cols-2">
      <LinkGroup kind="hotel" vendor={vendor} canEdit={canEdit} />
      <LinkGroup kind="vehicle" vendor={vendor} canEdit={canEdit} />
    </div>
  </div>
)

export default VendorLinks
