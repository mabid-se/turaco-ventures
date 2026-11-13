import ListingSection from '@/app/(public)/_components/listing/ListingSection'
import RetryErrorState from '@/app/(public)/_components/RetryErrorState'
import HotelFilter, { HotelFilterFromUrl } from '@/app/(public)/hotels/_components/HotelFilter'
import EmptyState from '@/app/_components/shared/EmptyState'
import { Button } from '@/app/_components/ui/button'
import { env } from '@/env'
import { getHotels } from '@/lib/api/public'
import { quoteLink } from '@/lib/constants'
import { BedDouble } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'

/**
 * The hotels list's data and state (spec M1-05 AC-2, AC-5): every hotel loads on the server. The filter reads the URL
 * on the client, so its Suspense fallback is the unfiltered list: the prerendered HTML holds every card.
 */
const HotelResults = async () => {
  const hotels = await getHotels()

  if (!hotels) {
    return (
      <ListingSection title="Hotels">
        <RetryErrorState
          title="We could not load hotels"
          message="Check your connection and try again, or ask us on WhatsApp."
        />
      </ListingSection>
    )
  }
  if (hotels.length === 0) {
    return (
      <ListingSection title="Hotels">
        <EmptyState
          icon={<BedDouble className="size-6" />}
          title="No hotels listed yet"
          description="We still book rooms across the north. Tell us where and when, and we send options with prices."
          action={
            <Button asChild variant="outline">
              <Link href={quoteLink({ need: 'hotel' })}>Request a quote</Link>
            </Button>
          }
        />
      </ListingSection>
    )
  }
  const props = {
    hotels,
    siteKey: env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    isProduction: process.env.NODE_ENV === 'production',
  }
  return (
    <Suspense fallback={<HotelFilter {...props} />}>
      <HotelFilterFromUrl {...props} />
    </Suspense>
  )
}

export default HotelResults
