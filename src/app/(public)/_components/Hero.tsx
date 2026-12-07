import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import HeroSlideshow from '@/app/(public)/_components/HeroSlideshow'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { WHATSAPP_LINK } from '@/lib/constants'
import { ArrowRight, CalendarDays, MapPin, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'

const HIGHLIGHTS = [
  { icon: CalendarDays, text: 'Departures every Thursday' },
  { icon: MapPin, text: 'Pickup from Islamabad' },
  { icon: ShieldCheck, text: 'Guide and first aid on every trip' },
]

/** The landing hero copy over the photo slideshow (spec M1-01 AC-2); children is the next departure card. */
const Hero = ({ children }: { children?: ReactNode }) => (
  <HeroSlideshow>
    <div>
      <p className="font-heading text-3xl font-medium text-primary italic sm:text-4xl">Explore</p>
      <h1 className="mt-1 max-w-3xl text-display font-bold">The mountains are calling you</h1>
      <p className="mt-5 max-w-xl text-lg text-inverse-foreground/90">
        Weekly group departures from Islamabad, plus private and custom trips for families, students, companies and
        visitors from abroad. Tell us your plan and we reply on WhatsApp.
      </p>
      <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
        <Button asChild size="lg">
          <QuoteLink opening={{}}>
            Request a quote <ArrowRight aria-hidden="true" />
          </QuoteLink>
        </Button>
        <Button asChild size="lg" variant="outline-inverse">
          <a href={WHATSAPP_LINK}>
            <WhatsAppIcon />
            Chat on WhatsApp
          </a>
        </Button>
      </div>
      <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-inverse-foreground/90">
        {HIGHLIGHTS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2">
            <Icon className="size-4 text-primary" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>
    </div>
    {children}
  </HeroSlideshow>
)

export default Hero
