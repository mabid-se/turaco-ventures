import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import {
  CONTACT_NUMBERS,
  FACEBOOK_HANDLE,
  FACEBOOK_LINK,
  INSTAGRAM_HANDLE,
  INSTAGRAM_LINK,
  OFFICE_ADDRESS,
} from '@/lib/constants'
import { ArrowRight, MapPin, Phone } from 'lucide-react'

const CARD = 'rounded-xl border bg-card p-5 text-card-foreground shadow-sm'
const SOCIAL_ICON = 'size-5 shrink-0 text-primary'

const SOCIALS = [
  {
    label: 'Facebook',
    value: FACEBOOK_HANDLE,
    link: FACEBOOK_LINK,
    icon: <FacebookIcon className={SOCIAL_ICON} />,
  },
  {
    label: 'Instagram',
    value: INSTAGRAM_HANDLE,
    link: INSTAGRAM_LINK,
    icon: <InstagramIcon className={SOCIAL_ICON} />,
  },
]

/** wa.me link for a number shown as "+92 330 5978097". */
const whatsappLink = (display: string) => `https://wa.me/${display.replace(/\D/g, '')}`

/**
 * The contact page aside (spec M1-02 AC-3). Both numbers take WhatsApp; only +92 330 5978097 takes calls, so it is
 * the only tel: link (owner, November 9th, 2026).
 */
const ContactDetails = () => (
  <aside aria-label="Contact details" className="grid content-start gap-5 lg:sticky lg:top-header-offset lg:self-start">
    <div className={CARD}>
      <h2 className="text-h3">Talk to us</h2>
      <ul className="mt-4 grid gap-3">
        {CONTACT_NUMBERS.map((contact) => (
          <li key={contact.display} className="rounded-xl border p-4">
            <p className="text-sm text-muted-foreground">{contact.label}</p>
            <p className="mt-0.5 font-heading text-xl font-semibold tabular-nums select-text">{contact.display}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button asChild variant="whatsapp">
                <a href={whatsappLink(contact.display)} aria-label={`WhatsApp ${contact.display}`}>
                  <WhatsAppIcon />
                  WhatsApp
                </a>
              </Button>
              {contact.kind === 'call' && (
                <Button asChild variant="outline">
                  <a href={contact.link} aria-label={`Call ${contact.display}`}>
                    <Phone aria-hidden="true" />
                    Call
                  </a>
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
    <div className={CARD}>
      <h2 className="text-h3">Follow us</h2>
      <ul className="mt-3 grid gap-1">
        {SOCIALS.map((social) => (
          <li key={social.link}>
            <a href={social.link} className="flex min-h-12 items-center gap-3 rounded-lg px-2 hover:bg-accent">
              {social.icon}
              <span>
                <span className="block text-xs text-muted-foreground">{social.label}</span>
                <span className="block font-semibold">{social.value}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
    <div className={CARD}>
      <h2 className="text-h3">Office</h2>
      <p className="mt-3 flex items-start gap-3 font-semibold">
        <MapPin className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <span className="select-text">{OFFICE_ADDRESS}</span>
      </p>
    </div>
    <div className="rounded-xl border bg-muted p-5 shadow-sm">
      <h2 className="text-h3">Looking for a price?</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        The quote form asks for your dates and group size, so we can send your price faster.
      </p>
      <Button asChild variant="outline" className="mt-4 w-full">
        <QuoteLink opening={{}}>
          Request a quote <ArrowRight aria-hidden="true" />
        </QuoteLink>
      </Button>
    </div>
  </aside>
)

export default ContactDetails
