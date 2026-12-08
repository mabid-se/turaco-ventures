import MessageBand from '@/app/(public)/_components/MessageBand'
import { Button } from '@/app/_components/ui/button'
import { HOME_PAGE_LINK } from '@/lib/constants'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

/** A wrong, replaced or archived link (spec M4-06 AC-5): one message for all. Next sends 404 and adds noindex. */
const QuoteNotFound = () => (
  <MessageBand
    title="Quote not found"
    message="This link may be old or mistyped, or a newer link replaced it. Message us and we will send you the right one."
    action={
      <Button asChild size="lg">
        <Link href={HOME_PAGE_LINK}>
          Go to the home page <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    }
  />
)

export default QuoteNotFound
