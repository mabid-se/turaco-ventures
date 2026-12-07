import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import LandingSection from '@/app/(public)/_components/LandingSection'
import { Button } from '@/app/_components/ui/button'
import { HOTELS_PAGE_LINK, TRANSPORT_PAGE_LINK } from '@/lib/constants'
import type { QuickQuoteOpening } from '@/lib/quick-quote'
import { ArrowRight, BedDouble, Car, Check, type LucideIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

type Service = {
  title: string
  photo: string
  alt: string
  icon: LucideIcon
  points: string[]
  viewLabel: string
  viewLink: string
  /** Completes the link name for screen readers: "Get a quote for transport". */
  quoteFor: string
  quoteOpening: QuickQuoteOpening
}

const SERVICES: Service[] = [
  {
    title: 'Vehicles with drivers',
    photo: '/images/web/svc-transport.jpg',
    alt: 'A white Toyota Coaster minibus',
    icon: Car,
    points: [
      'Cars, Hiace vans and Coasters for 2 to 29 travellers',
      'Drivers who know the mountain roads',
      'Airport pickup in Islamabad and Lahore',
    ],
    viewLabel: 'View vehicles',
    viewLink: TRANSPORT_PAGE_LINK,
    quoteFor: 'transport',
    quoteOpening: { need: 'transport' },
  },
  {
    title: 'Hotel bookings',
    photo: '/images/web/svc-hotels.jpg',
    alt: 'Hotel lawn with chairs facing the mountains',
    icon: BedDouble,
    points: [
      'Partner hotels in Naran, Hunza, Skardu, Swat and Neelum',
      'Family rooms, budget and premium options',
      'Rooms confirmed for your dates before you travel',
    ],
    viewLabel: 'View hotels',
    viewLink: HOTELS_PAGE_LINK,
    quoteFor: 'hotels',
    quoteOpening: { need: 'hotel' },
  },
]

/** "Transport and hotels, booked for you" (spec M1-01 AC-9). */
const ServicesSection = () => (
  <LandingSection
    id="services"
    eyebrow="More than tours"
    title="Transport and hotels, booked for you"
    tone="muted"
    aside={
      <p className="max-w-md text-muted-foreground">
        Already have a plan? Book only the vehicle or only the rooms. Quotes come on WhatsApp, just like trips.
      </p>
    }
  >
    <ul className="mt-10 grid gap-5 lg:grid-cols-2">
      {SERVICES.map((service) => {
        const Icon = service.icon
        const titleId = `service-${service.quoteFor}`
        return (
          <li key={service.title}>
            <article
              aria-labelledby={titleId}
              className="flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm sm:flex-row lg:flex-col xl:flex-row"
            >
              <div className="relative aspect-16/10 w-full sm:aspect-auto sm:w-2/5 lg:aspect-video lg:w-full xl:aspect-auto xl:w-2/5">
                <Image
                  src={service.photo}
                  alt={service.alt}
                  fill
                  sizes="(min-width: 640px) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 id={titleId} className="mt-4 text-h3">
                  {service.title}
                </h3>
                <ul className="mt-3 grid gap-2 text-sm">
                  {service.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-6">
                  <Button asChild variant="outline">
                    <Link href={service.viewLink}>{service.viewLabel}</Link>
                  </Button>
                  <Button asChild variant="link">
                    <QuoteLink opening={service.quoteOpening} aria-label={`Get a quote for ${service.quoteFor}`}>
                      Get a quote <ArrowRight aria-hidden="true" />
                    </QuoteLink>
                  </Button>
                </div>
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  </LandingSection>
)

export default ServicesSection
