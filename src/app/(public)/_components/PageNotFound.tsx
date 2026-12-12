import MessageBand from '@/app/(public)/_components/MessageBand'
import { Button } from '@/app/_components/ui/button'
import { HOME_PAGE_LINK, TRIPS_PAGE_LINK } from '@/lib/constants'
import { ArrowRight, House } from 'lucide-react'
import Link from 'next/link'

/**
 * The site-wide 404 band (spec M7-04 AC-1, mockup m7-01), shown by the root not-found page inside the site frame. Pages
 * with their own message (an unknown trip, destination or quote link) keep it.
 */
const PageNotFound = () => (
  <MessageBand
    eyebrow="Error 404"
    title="We could not find this page"
    message="The link may be old or mistyped. Start from the home page, see our trips, or ask us on WhatsApp."
    action={
      <>
        <Button asChild size="lg">
          <Link href={HOME_PAGE_LINK}>
            <House aria-hidden="true" />
            Home
          </Link>
        </Button>
        <Button asChild variant="outline-inverse" size="lg">
          <Link href={TRIPS_PAGE_LINK}>
            See our trips <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </>
    }
  />
)

export default PageNotFound
