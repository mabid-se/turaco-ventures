import { CUSTOM_TRIP_ITEM, HOTELS_PAGE_LINK, TRANSPORT_PAGE_LINK, TRIPS_PAGE_LINK } from '@/lib/constants'
import { ArrowRight, BedDouble, Car, type LucideIcon, Route, Users } from 'lucide-react'
import Link from 'next/link'

const OFFERS: { icon: LucideIcon; title: string; text: string; action: string; link: string }[] = [
  {
    icon: Users,
    title: 'Group trips',
    text: 'Departures to Naran, Hunza, Swat and Skardu in the season, with transport, hotels, meals and a guide.',
    action: 'See trips',
    link: TRIPS_PAGE_LINK,
  },
  {
    icon: Route,
    title: 'Custom trips',
    text: 'Your dates, your group and your pace. We plan the route and send one price in PKR.',
    action: 'Plan a custom trip',
    link: CUSTOM_TRIP_ITEM.link,
  },
  {
    icon: BedDouble,
    title: 'Hotels',
    text: 'Rooms in the valleys, booked for your dates, in hotels we know.',
    action: 'See hotels',
    link: HOTELS_PAGE_LINK,
  },
  {
    icon: Car,
    title: 'Transport',
    text: 'Cars, Hiace vans, 4x4 jeeps, coasters and buses, with drivers who know the mountain roads.',
    action: 'See transport',
    link: TRANSPORT_PAGE_LINK,
  },
]

/** "What we offer" (spec M1-02 AC-1): four cards, each with a link to its page. */
const WhatWeOffer = () => (
  <section aria-labelledby="offer-title" className="py-section">
    <div className="mx-auto w-full max-w-page px-gutter">
      <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">What we offer</p>
      <h2 id="offer-title" className="mt-2 max-w-2xl text-h2">
        Everything for a trip in Pakistan, in one place
      </h2>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {OFFERS.map(({ icon: Icon, title, text, action, link }) => (
          <li key={title} className="flex flex-col rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
            <span className="grid size-12 place-items-center rounded-full bg-secondary text-secondary-foreground">
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-h3">{title}</h3>
            <p className="mt-2 flex-1 text-muted-foreground">{text}</p>
            <Link
              href={link}
              className="mt-4 inline-flex min-h-11 items-center gap-2 self-start font-semibold underline-offset-4 hover:underline"
            >
              {action}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
)

export default WhatWeOffer
