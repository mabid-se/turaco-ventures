import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { CONTACT_NUMBERS, FACEBOOK_LINK, INSTAGRAM_LINK } from '@/lib/constants'
import { ArrowRight, Phone } from 'lucide-react'
import type { ReactNode } from 'react'

const ICON = 'size-6 shrink-0 text-primary'

const CONTACT_ICONS = {
  whatsapp: <WhatsAppIcon className={ICON} />,
  call: <Phone className={ICON} aria-hidden="true" />,
}

// Both numbers come from CONTACT_NUMBERS: +92 305 3554532 is WhatsApp only, +92 330 5978097 takes calls (AC-10).
const CHANNELS: { label: string; value: string; link: string; icon: ReactNode }[] = [
  ...CONTACT_NUMBERS.map((contact) => ({
    label: contact.label,
    value: contact.display,
    link: contact.link,
    icon: CONTACT_ICONS[contact.kind],
  })),
  { label: 'Facebook', value: 'turacoventures.pk', link: FACEBOOK_LINK, icon: <FacebookIcon className={ICON} /> },
  { label: 'Instagram', value: '@turacoventures.pk', link: INSTAGRAM_LINK, icon: <InstagramIcon className={ICON} /> },
]

/** "Plan your trip with a real person" on amber (spec M1-01 AC-9, AC-10). */
const ContactStrip = () => (
  <section id="contact" aria-labelledby="contact-title" className="bg-primary py-14 text-primary-foreground sm:py-16">
    <div className="mx-auto grid w-full max-w-page gap-10 px-gutter lg:grid-cols-2 lg:items-center">
      <div>
        <h2 id="contact-title" className="text-h2">
          Plan your trip with a real person
        </h2>
        <p className="mt-3 max-w-lg text-lg">
          Message us on WhatsApp or call. We answer questions about dates, hotels and group prices before you book
          anything.
        </p>
        <Button asChild variant="inverse" size="lg" className="mt-6">
          <QuoteLink opening={{}}>
            Request a quote <ArrowRight aria-hidden="true" />
          </QuoteLink>
        </Button>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {CHANNELS.map((channel) => (
          <li key={channel.link}>
            <a
              href={channel.link}
              aria-label={`${channel.label} ${channel.value}`}
              className="flex min-h-16 items-center gap-3 rounded-xl bg-inverse px-4 py-3 text-inverse-foreground hover:bg-inverse/90"
            >
              {channel.icon}
              <span>
                <span className="block text-xs text-inverse-muted">{channel.label}</span>
                <span className="block font-semibold tabular-nums">{channel.value}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
)

export default ContactStrip
