import { Button } from '@/app/_components/ui/button'
import { ADMIN_PAGE_LINK } from '@/lib/auth'
import { LayoutDashboard, SearchX } from 'lucide-react'
import Link from 'next/link'

/**
 * The admin 404 (spec M7-04 AC-3, mockup m7-01): an unknown `/admin` address, or a page that calls `notFound()` without
 * its own message, inside the admin shell, so the sidebar and search still work. The 403 card with a search icon.
 */
const AdminNotFound = () => (
  <div className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
    <div className="w-full max-w-lg rounded-2xl border bg-card p-6 text-center text-card-foreground shadow-md transition-opacity duration-300 motion-reduce:transition-none sm:p-10 starting:opacity-0">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
        <SearchX aria-hidden="true" className="size-7" />
      </span>
      <p className="mt-5 text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Error 404</p>
      <h1 className="mt-2 text-h2">We could not find this page</h1>
      <p className="mt-3 text-muted-foreground">
        The link may be old, or the item was archived. Use the menu to find what you need.
      </p>
      <div className="mt-8 flex justify-center">
        <Button asChild size="lg">
          <Link href={ADMIN_PAGE_LINK}>
            <LayoutDashboard aria-hidden="true" />
            Back to dashboard
          </Link>
        </Button>
      </div>
    </div>
  </div>
)

export default AdminNotFound
