import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { ADMIN_PAGE_LINK, LEADS_PAGE_LINK } from '@/lib/auth'
import { FileX, LayoutDashboard, SearchX, ShieldX } from 'lucide-react'
import Link from 'next/link'

/*
  The builder pages' other states (spec M4-03 UI states, Error behavior, Authorization behavior).
*/

/** Operations and accounts (Authorization behavior); the quotation list comes in M4-11, so back to the dashboard. */
export const QuotationForbidden = () => (
  <div className="mx-auto flex max-w-xl flex-col items-center py-12 text-center lg:py-20">
    <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
      <ShieldX aria-hidden="true" className="size-7" />
    </span>
    <p className="mt-5 text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Error 403</p>
    <h1 className="mt-2 text-h2">You do not have access to this page</h1>
    <p className="mt-3 text-muted-foreground">Your role can read quotations but not make them.</p>
    <Button asChild size="lg" className="mt-6">
      <Link href={ADMIN_PAGE_LINK}>
        <LayoutDashboard aria-hidden="true" />
        Back to the dashboard
      </Link>
    </Button>
  </div>
)

export const BuilderSkeleton = ({ label }: { label: string }) => (
  <section role="status" aria-label={label} aria-busy="true" className="flex flex-col gap-6">
    <Skeleton className="h-9 w-64 max-w-full" />
    <div className="grid gap-6 lg:grid-cols-3">
      <Skeleton className="h-96 rounded-2xl lg:col-span-2" />
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  </section>
)

export const LeadNotFound = () => (
  <EmptyState
    icon={<SearchX />}
    title="Lead not found"
    description="The link may be incomplete, or the lead is not in your list."
    action={
      <Button asChild variant="outline">
        <Link href={LEADS_PAGE_LINK}>Back to leads</Link>
      </Button>
    }
  />
)

export const QuotationNotFound = () => (
  <EmptyState
    icon={<FileX />}
    title="Quotation not found"
    description="It may be on a lead that is not yours, or the link is wrong."
    action={
      <Button asChild variant="outline">
        <Link href={LEADS_PAGE_LINK}>Back to leads</Link>
      </Button>
    }
  />
)

export const LoadError = ({ title, onRetry }: { title: string; onRetry: () => void }) => (
  <ErrorState title={title} message="Check your connection and try again." onRetry={onRetry} />
)
