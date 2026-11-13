import DestinationMessage from '@/app/(public)/destinations/[slug]/_components/DestinationMessage'
import { Button } from '@/app/_components/ui/button'
import { DESTINATIONS_PAGE_LINK } from '@/lib/constants'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

/** An unknown or unpublished destination (spec M1-03 AC-10). Next sends 404 and adds noindex. */
const DestinationNotFound = () => (
  <DestinationMessage
    title="We could not find this destination"
    message="It may have moved or is not listed yet. See where we travel, or ask us on WhatsApp."
    action={
      <Button asChild size="lg">
        <Link href={DESTINATIONS_PAGE_LINK}>
          All destinations <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    }
  />
)

export default DestinationNotFound
