import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import PrivacyChoicesButton from '@/app/_components/layout/PrivacyChoicesButton'
import { Button } from '@/app/_components/ui/button'
import {
  CURRENT_YEAR,
  FACEBOOK_LINK,
  FOOTER_COMPANY_ITEMS,
  FOOTER_EXPLORE_ITEMS,
  FOOTER_LEGAL_ITEMS,
  INSTAGRAM_LINK,
  LOGO_ON_DARK,
  type NavItem,
  OFFICE_ADDRESS,
  CONTACT_NUMBERS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
} from '@/lib/constants'
import { cn } from '@/lib/utils'
import { MapPin, Phone } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

const HEADING = 'font-sans text-sm font-semibold tracking-eyebrow text-primary uppercase'
const LINK = 'inline-flex min-h-11 min-w-11 items-center hover:underline'
const CONTACT_ICONS = {
  whatsapp: <WhatsAppIcon className="size-4" />,
  call: <Phone className="size-4" aria-hidden="true" />,
}

/**
 * Site footer on navy (spec M0-04 AC-7), from the approved m1-01 landing mockup. While the privacy choice card is open
 * on a phone, the footer makes room so its last links scroll above the card (spec M7-10 AC-8).
 */
const SiteFooter = () => {
  return (
    <footer className="bg-inverse pt-14 pb-24 text-inverse-foreground max-sm:peer-data-[state=open]/consent:pb-72">
      <div className="mx-auto w-full max-w-page px-gutter">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-footer">
          <div className="col-span-2 lg:col-span-1">
            <Image
              src={LOGO_ON_DARK}
              alt={`${SITE_NAME}: ${SITE_TAGLINE}`}
              width={112}
              height={96}
              className="h-24 w-auto"
            />
            <p className="mt-4 max-w-xs text-sm text-inverse-muted">{SITE_DESCRIPTION}</p>
          </div>
          <FooterNav id="footer-explore" title="Explore" items={FOOTER_EXPLORE_ITEMS} />
          <FooterNav id="footer-company" title="Company" items={FOOTER_COMPANY_ITEMS} />
          <div className="col-span-2 sm:col-span-1">
            <h2 className={HEADING}>Contact</h2>
            <ul className="mt-4 grid gap-1 text-sm">
              {CONTACT_NUMBERS.map((contact) => (
                <li key={contact.link}>
                  <a
                    className="inline-flex min-h-11 items-center gap-2 tabular-nums hover:underline"
                    href={contact.link}
                    aria-label={`${contact.label} ${contact.display}`}
                  >
                    {CONTACT_ICONS[contact.kind]}
                    <span className="select-text">{contact.display}</span>
                  </a>
                </li>
              ))}
              <li className="flex min-h-11 items-start gap-2 py-3">
                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span className="select-text">{OFFICE_ADDRESS}</span>
              </li>
            </ul>
            <div className="mt-3 flex gap-2">
              <Button asChild variant="outline-inverse" size="icon">
                <a href={FACEBOOK_LINK} aria-label={`${SITE_NAME} on Facebook`}>
                  <FacebookIcon />
                </a>
              </Button>
              <Button asChild variant="outline-inverse" size="icon">
                <a href={INSTAGRAM_LINK} aria-label={`${SITE_NAME} on Instagram`}>
                  <InstagramIcon />
                </a>
              </Button>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-inverse-foreground/15 pt-6 text-sm text-inverse-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {CURRENT_YEAR} {SITE_NAME}. All prices in PKR.
          </p>
          <ul className="flex flex-wrap gap-x-4">
            {FOOTER_LEGAL_ITEMS.map((item) => (
              <li key={item.link}>
                <Link className={cn(LINK, 'lg:justify-end')} href={item.link}>
                  {item.name}
                </Link>
              </li>
            ))}
            <li>
              <PrivacyChoicesButton className={cn(LINK, 'cursor-pointer')} />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

const FooterNav = ({ id, title, items }: { id: string; title: string; items: NavItem[] }) => (
  <nav aria-labelledby={id}>
    <h2 id={id} className={HEADING}>
      {title}
    </h2>
    <ul className="mt-4 grid gap-1 text-sm">
      {items.map((item) => (
        <li key={item.link}>
          <Link className={LINK} href={item.link}>
            {item.name}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)

export default SiteFooter
