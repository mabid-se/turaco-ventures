import RequestBookingButton from '@/app/(public)/_components/booking-request/RequestBookingButton'
import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import type { BookingItem } from '@/lib/booking-request'
import { WHATSAPP_LINK } from '@/lib/constants'
import { ArrowRight } from 'lucide-react'

/**
 * "Bringing a group of 10 or more?" (spec M1-04 AC-9): the closing quote, "Request booking" (spec M5-05 AC-1) and
 * WhatsApp call to action.
 */
const TripCta = ({ slug, booking }: { slug: string; booking: BookingItem }) => (
  <section aria-labelledby="cta-title" className="bg-inverse bg-topo py-14 text-inverse-foreground sm:py-16">
    <div className="mx-auto flex w-full max-w-page flex-col gap-8 px-gutter lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 id="cta-title" className="text-h2">
          Bringing a group of 10 or more?
        </h2>
        <p className="mt-2 max-w-xl text-inverse-muted">
          Schools, offices and big families can have this trip as a private departure on their own dates.
        </p>
      </div>
      <div className="grid gap-3 sm:flex sm:flex-wrap">
        <Button asChild size="lg">
          <QuoteLink opening={{ need: 'trip', trip: slug }}>
            Request a quote <ArrowRight aria-hidden="true" />
          </QuoteLink>
        </Button>
        <RequestBookingButton item={booking} variant="inverse" size="lg" />
        <Button asChild variant="outline-inverse" size="lg">
          <a href={WHATSAPP_LINK}>
            <WhatsAppIcon />
            Ask on WhatsApp
          </a>
        </Button>
      </div>
    </div>
  </section>
)

export default TripCta
