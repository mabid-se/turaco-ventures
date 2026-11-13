import MessageBand from '@/app/(public)/_components/MessageBand'
import { Button } from '@/app/_components/ui/button'
import { TRIPS_PAGE_LINK } from '@/lib/constants'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

/** An unknown or unpublished trip (spec M1-04 AC-9). Next sends 404 and adds noindex. */
const TripNotFound = () => (
  <MessageBand
    title="We could not find this trip"
    message="It may have finished or is not listed yet. See our trips, or ask us on WhatsApp."
    action={
      <Button asChild size="lg">
        <Link href={TRIPS_PAGE_LINK}>
          All trips <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    }
  />
)

export default TripNotFound
