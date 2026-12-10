import { Button } from '@/app/_components/ui/button'
import { MY_QUOTES_PAGE_LINK } from '@/lib/account'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import type { ComponentProps } from 'react'

type AllQuotesLinkProps = Pick<ComponentProps<typeof Button>, 'variant' | 'className'>

/** "All quotes" back to the list: on a quote's band and on "Quote not found" (spec M5-02 AC-4, AC-10). */
const AllQuotesLink = ({ variant, className }: AllQuotesLinkProps) => (
  <Button asChild variant={variant} size="lg" className={className}>
    <Link href={MY_QUOTES_PAGE_LINK}>
      <ArrowLeft aria-hidden="true" />
      All quotes
    </Link>
  </Button>
)

export default AllQuotesLink
