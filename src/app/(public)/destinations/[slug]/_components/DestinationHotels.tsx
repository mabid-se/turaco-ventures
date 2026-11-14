'use client'

import QuoteDialog from '@/app/(public)/_components/quote-dialog/QuoteDialog'
import EmptyState from '@/app/_components/shared/EmptyState'
import HotelCard, { type HotelCardHotel } from '@/app/_components/shared/HotelCard'
import { Button } from '@/app/_components/ui/button'
import { useQuoteDialog } from '@/hooks/use-quote-dialog'
import { hotelsForDestinationLink, quoteLink } from '@/lib/constants'
import { ArrowRight, BedDouble } from 'lucide-react'
import Link from 'next/link'

type DestinationHotelsProps = {
  name: string
  slug: string
  hotels: HotelCardHotel[]
  siteKey?: string
  isProduction: boolean
}

/**
 * "Hotels in <name>" (spec M1-03 AC-9): the shared hotel card for each linked hotel, or the empty state, and the link
 * to the hotels page for this destination. The hotels come with the destination, so there is no loading or error state.
 * "Get a quote" opens the quote dialog with that hotel (spec M1-05 AC-6).
 */
const DestinationHotels = ({ name, slug, hotels, siteKey, isProduction }: DestinationHotelsProps) => {
  const quote = useQuoteDialog({ siteKey, isProduction })
  return (
    <section aria-labelledby="hotels-title" className="py-section">
      <div className="mx-auto w-full max-w-page px-gutter">
        <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Where you stay</p>
        <h2 id="hotels-title" className="mt-2 text-h2">
          {`Hotels in ${name}`}
        </h2>
        <div className="mt-10">
          {hotels.length === 0 && (
            <EmptyState
              icon={<BedDouble className="size-6" />}
              title="No partner hotels listed yet"
              description={`We can still book rooms in ${name} for you. Mention it in your quote request.`}
              action={
                <Button asChild variant="outline">
                  <Link href={quoteLink({ need: 'hotel', destination: slug })}>Request a quote</Link>
                </Button>
              }
            />
          )}
          {hotels.length > 0 && (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {hotels.map((hotel) => (
                <li key={hotel.id}>
                  <HotelCard hotel={hotel} onQuote={() => quote.open({ kind: 'hotel', hotel })} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <Button asChild variant="outline" className="mt-10">
          <Link href={hotelsForDestinationLink(slug)}>
            {`All hotels in ${name}`} <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
      <QuoteDialog quote={quote} />
    </section>
  )
}

export default DestinationHotels
