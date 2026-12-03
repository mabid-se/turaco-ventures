import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { GlanceFact } from '@/app/admin/_components/FormPage/AtAGlance'
import { formatDate } from '@/lib/format/formatDate'
import { displayPhone, whatsappLinkOf } from '@/lib/leads'
import { linkedLine, typesText, type VendorDetail } from '@/lib/vendors'
import { Phone } from 'lucide-react'
import type { ReactNode } from 'react'

import { TypeBadges } from '@/app/admin/vendors/_components/VendorRows'

/** "Hotel, Restaurant · Karim Baig · +92 300 1234567 · Skardu": the Details summary (spec M3-02 AC-9). */
export const detailsSummary = (vendor: VendorDetail) =>
  [typesText(vendor.types), vendor.contactPerson, displayPhone(vendor.phone), vendor.city].filter(Boolean).join(' · ')

/** "TVN-001 · Hotel, Restaurant · Skardu": the closed At a glance card below 1280 px. */
export const glanceSummary = (vendor: VendorDetail) =>
  [vendor.code, typesText(vendor.types), vendor.city].filter(Boolean).join(' · ')

/** The phone with WhatsApp and Call, named after the person reached (spec M3-02 AC-11). */
const PhoneLinks = ({ phone, who }: { phone: string; who: string }) => (
  <span className="flex flex-wrap items-center gap-2">
    <span className="tabular-nums">{displayPhone(phone)}</span>
    <Button asChild variant="whatsapp" size="icon">
      <a href={whatsappLinkOf(phone)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${who}`}>
        <WhatsAppIcon aria-hidden="true" className="size-4" />
      </a>
    </Button>
    <Button asChild variant="outline" size="icon">
      <a href={`tel:${phone}`} aria-label={`Call ${who}`}>
        <Phone aria-hidden="true" />
      </a>
    </Button>
  </span>
)

/** At a glance: code, types, contact, city, links and dates (spec M3-02 AC-9; mockup `m3-02`). */
export const GlanceFacts = ({ vendor }: { vendor: VendorDetail }) => (
  <dl className="grid gap-3 px-4 py-3">
    <GlanceFact term="Code">
      <span className="text-info tabular-nums">{vendor.code}</span>
    </GlanceFact>
    <GlanceFact term="Types">
      <TypeBadges types={vendor.types} />
    </GlanceFact>
    <GlanceFact term={vendor.contactPerson ?? 'Phone'}>
      <PhoneLinks phone={vendor.phone} who={vendor.contactPerson ?? vendor.name} />
    </GlanceFact>
    {vendor.city && <GlanceFact term="City">{vendor.city}</GlanceFact>}
    <GlanceFact term="Linked">
      <a href="#panel-linked" className="underline underline-offset-4">
        {linkedLine(vendor)}
      </a>
    </GlanceFact>
    <GlanceFact term="Added · changed">
      {formatDate(vendor.createdAt)} · {formatDate(vendor.updatedAt)}
    </GlanceFact>
  </dl>
)

const Fact = ({ term, wide, children }: { term: string; wide?: boolean; children: ReactNode }) => (
  <div data-wide={wide} className="grid gap-1 data-[wide=true]:sm:col-span-2">
    <dt className="text-sm text-muted-foreground">{term}</dt>
    <dd className="font-semibold">
      {children ?? <span className="font-normal text-muted-foreground">Not added</span>}
    </dd>
  </div>
)

/** The Details read view: every saved field (spec M3-02 AC-9, AC-11). */
export const DetailsView = ({ vendor }: { vendor: VendorDetail }) => {
  const second = [vendor.secondaryContactName, vendor.secondaryPhone && displayPhone(vendor.secondaryPhone)]
    .filter(Boolean)
    .join(' · ')
  return (
    <dl className="grid gap-5 transition-opacity duration-300 motion-reduce:transition-none sm:grid-cols-2 starting:opacity-0">
      <Fact term="Name">{vendor.name}</Fact>
      <Fact term="Types">
        <TypeBadges types={vendor.types} />
      </Fact>
      <Fact term="Contact person">{vendor.contactPerson}</Fact>
      <Fact term="Phone">
        <PhoneLinks phone={vendor.phone} who={vendor.contactPerson ?? vendor.name} />
      </Fact>
      <Fact term="Second contact">{second || null}</Fact>
      <Fact term="City">{vendor.city}</Fact>
      <Fact term="Address" wide>
        {vendor.address}
      </Fact>
      <Fact term="Notes" wide>
        {vendor.notes && <span className="font-normal whitespace-pre-line">{vendor.notes}</span>}
      </Fact>
    </dl>
  )
}

const LinkList = ({ title, items, none }: { title: string; items: VendorDetail['hotels']; none: string }) => (
  <div className="grid gap-2">
    <h3 className="font-sans text-base font-semibold">
      {title} <span className="text-muted-foreground tabular-nums">{items.length}</span>
    </h3>
    {items.length === 0 && <p className="text-sm text-muted-foreground">{none}</p>}
    {items.length > 0 && (
      <ul className="divide-y rounded-xl border">
        {items.map((item) => (
          <li key={item.id} className="px-4 py-3 text-sm font-semibold">
            {item.name}
          </li>
        ))}
      </ul>
    )}
  </div>
)

/** The linked hotels and vehicles, read only here; linking from this page is M3-02b (spec M3-02 AC-11). */
export const LinkedView = ({ vendor }: { vendor: VendorDetail }) => {
  if (vendor.hotels.length === 0 && vendor.vehicles.length === 0) {
    return <p className="text-sm text-muted-foreground">No hotels or vehicles linked yet.</p>
  }
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <LinkList title="Hotels" items={vendor.hotels} none="No hotels linked." />
      <LinkList title="Vehicles" items={vendor.vehicles} none="No vehicles linked." />
    </div>
  )
}
