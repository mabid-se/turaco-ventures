import { Button } from '@/app/_components/ui/button'
import { PROFILE_PAGE_LINK } from '@/lib/auth'
import { ExternalLink, LayoutDashboard, User } from 'lucide-react'
import Link from 'next/link'

/** The dashboard of operations and accounts in M2 (spec M2-04 AC-8, mockup `m2-07`): they have no lead access. */
const NoLeadAccess = () => (
  <section className="col-span-full flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center text-card-foreground">
    <span
      aria-hidden="true"
      className="grid size-14 place-items-center rounded-full bg-secondary text-secondary-foreground"
    >
      <LayoutDashboard className="size-7" />
    </span>
    <h2 className="mt-5 font-sans text-lg font-semibold">Nothing to show here yet</h2>
    <p className="mt-2 max-w-md text-muted-foreground">
      Open quotations and upcoming trip runs show here once those parts of the system are ready. Your profile and the
      website are one click away.
    </p>
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      <Button asChild>
        <Link href={PROFILE_PAGE_LINK}>
          <User aria-hidden="true" />
          Profile
        </Link>
      </Button>
      <Button asChild variant="outline">
        <Link href="/">
          <ExternalLink aria-hidden="true" />
          View website
        </Link>
      </Button>
    </div>
  </section>
)

export default NoLeadAccess
