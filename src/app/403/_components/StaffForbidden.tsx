import { Button } from '@/app/_components/ui/button'
import { ADMIN_PAGE_LINK, ROLE_LABELS, type Role } from '@/lib/auth'
import { LayoutDashboard, ShieldX } from 'lucide-react'
import Link from 'next/link'

/** The 403 message for staff, inside the admin shell (spec M2-03 UI states, m2-08 staff frame). */
const StaffForbidden = ({ role }: { role: Role }) => (
  <div className="mx-auto flex max-w-xl flex-col items-center py-12 text-center lg:py-20">
    <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
      <ShieldX aria-hidden="true" className="size-7" />
    </span>
    <p className="mt-5 text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Error 403</p>
    <h1 className="mt-2 text-h2">You do not have access to this page</h1>
    <p className="mt-3 text-muted-foreground">
      Your role, <strong className="font-semibold text-foreground">{ROLE_LABELS[role]}</strong>, cannot open it. If you
      need it for your work, ask the Turaco admin.
    </p>
    <Button asChild size="lg" className="mt-6">
      <Link href={ADMIN_PAGE_LINK}>
        <LayoutDashboard aria-hidden="true" />
        Back to the dashboard
      </Link>
    </Button>
  </div>
)

export default StaffForbidden
