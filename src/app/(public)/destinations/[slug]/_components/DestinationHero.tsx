import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import Breadcrumb from '@/app/_components/shared/Breadcrumb'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { DESTINATIONS_PAGE_LINK, HOME_PAGE_LINK, REGION_NAMES, WHATSAPP_LINK } from '@/lib/constants'
import { countLabel, isAllowedImageUrl } from '@/lib/utils'
import type { schemas } from '@/types/schemas'
import { ArrowRight, BedDouble, CalendarDays, type LucideIcon, MapPin, Sun } from 'lucide-react'
import Image from 'next/image'
import type { z } from 'zod'

export type Destination = z.infer<typeof schemas.PublicDestinationDetailDto>

type DestinationHeroProps = {
  destination: Destination
  /** The first schedule label of the destination's trips ("Every Thursday"), or null. */
  departureLabel: string | null
  /** The best months from the season months ("May to September"), or null. */
  bestMonths: string | null
}

type Chip = { icon: LucideIcon; text: string }

/**
 * The destination band (spec M1-03 AC-5, mockup m1-03): the first photo behind a navy gradient (the plain navy band
 * without one), breadcrumb, region, name, summary, the quote and WhatsApp buttons and the chips that have a value.
 */
const DestinationHero = ({ destination, departureLabel, bestMonths }: DestinationHeroProps) => {
  const cover = destination.images[0]
  const hotelCount = destination.hotels.length
  const chips: Chip[] = []
  if (bestMonths) chips.push({ icon: Sun, text: `Best ${bestMonths}` })
  if (departureLabel) chips.push({ icon: CalendarDays, text: departureLabel })
  if (hotelCount > 0) chips.push({ icon: BedDouble, text: countLabel(hotelCount, 'partner hotel') })

  return (
    <section
      aria-labelledby="page-title"
      className="relative isolate overflow-hidden bg-inverse text-inverse-foreground"
    >
      {cover && isAllowedImageUrl(cover.url) && (
        <Image
          src={cover.url}
          alt={cover.caption ?? destination.name}
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="-z-20 object-cover"
        />
      )}
      <span className="absolute inset-0 -z-10 bg-linear-to-t from-inverse via-inverse/60 to-inverse/35 lg:bg-linear-to-r lg:from-inverse/95 lg:via-inverse/55 lg:to-inverse/10" />
      <div className="mx-auto flex min-h-136 w-full max-w-page flex-col justify-end px-gutter pt-32 pb-12 lg:min-h-160 lg:pb-16">
        <Breadcrumb
          items={[
            { name: 'Home', link: HOME_PAGE_LINK },
            { name: 'Destinations', link: DESTINATIONS_PAGE_LINK },
            { name: destination.name },
          ]}
        />
        <Badge variant="inverse" className="mt-3">
          <MapPin className="size-3.5" aria-hidden="true" />
          {REGION_NAMES[destination.region]}
        </Badge>
        <h1 id="page-title" className="mt-3 max-w-3xl text-display font-bold">
          {destination.name}
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-inverse-foreground/90">{destination.summary}</p>
        <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
          <Button asChild size="lg">
            <QuoteLink opening={{ need: 'trip' }}>
              Request a quote <ArrowRight aria-hidden="true" />
            </QuoteLink>
          </Button>
          <Button asChild variant="outline-inverse" size="lg">
            <a href={WHATSAPP_LINK}>
              <WhatsAppIcon />
              Ask on WhatsApp
            </a>
          </Button>
        </div>
        {chips.length > 0 && (
          <ul
            aria-label="At a glance"
            className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-inverse-foreground/90"
          >
            {chips.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default DestinationHero
