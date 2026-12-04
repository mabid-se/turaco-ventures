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

/** At a glance: code, types, contact, city, links, bank accounts when the role sees them, and dates (M3-02 AC-9, M3-02b AC-10). */
export const GlanceFacts = ({ vendor, bankLine }: { vendor: VendorDetail; bankLine?: string | null }) => (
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
    {bankLine && (
      <GlanceFact term="Bank accounts">
        <a href="#panel-bank-accounts" className="underline underline-offset-4">
          {bankLine}
        </a>
      </GlanceFact>
    )}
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
