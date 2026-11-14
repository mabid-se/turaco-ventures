import ListingSection from '@/app/(public)/_components/listing/ListingSection'
import RetryErrorState from '@/app/(public)/_components/RetryErrorState'
import VehicleFilter, { VehicleFilterFromUrl } from '@/app/(public)/transport/_components/VehicleFilter'
import EmptyState from '@/app/_components/shared/EmptyState'
import { Button } from '@/app/_components/ui/button'
import { env } from '@/env'
import { getVehicles } from '@/lib/api/public'
import { quoteLink } from '@/lib/constants'
import { Car } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'

/**
 * The transport list's data and state (spec M1-05 AC-4, AC-5): every vehicle loads on the server; the filter reads the
 * URL on the client behind a Suspense fallback that is the unfiltered list.
 */
const VehicleResults = async () => {
  const vehicles = await getVehicles()

  if (!vehicles) {
    return (
      <ListingSection title="Vehicles">
        <RetryErrorState
          title="We could not load vehicles"
          message="Check your connection and try again, or ask us on WhatsApp."
        />
      </ListingSection>
    )
  }
  if (vehicles.length === 0) {
    return (
      <ListingSection title="Vehicles">
        <EmptyState
          icon={<Car className="size-6" />}
          title="No vehicles listed yet"
          description="We still arrange transport for any group size. Tell us your route and dates."
          action={
            <Button asChild variant="outline">
              <Link href={quoteLink({ need: 'transport' })}>Request a quote</Link>
            </Button>
          }
        />
      </ListingSection>
    )
  }
  const props = {
    vehicles,
    siteKey: env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    isProduction: process.env.NODE_ENV === 'production',
  }
  return (
    <Suspense fallback={<VehicleFilter {...props} />}>
      <VehicleFilterFromUrl {...props} />
    </Suspense>
  )
}

export default VehicleResults
