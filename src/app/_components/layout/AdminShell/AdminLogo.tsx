import { ADMIN_PAGE_LINK } from '@/lib/auth'
import { LOGO_LIGHT, LOGO_ON_DARK, SITE_NAME } from '@/lib/constants'
import Image from 'next/image'
import Link from 'next/link'

/** The admin logo link (m2-07): the mark, then "Turaco Ventures" over "Admin"; the words hide in the collapsed rail. */
const AdminLogo = () => (
  <Link href={ADMIN_PAGE_LINK} className="flex min-h-11 min-w-0 items-center gap-3">
    <Image src={LOGO_LIGHT} alt="" width={42} height={36} className="h-9 w-auto dark:hidden" />
    <Image src={LOGO_ON_DARK} alt="" width={42} height={36} className="hidden h-9 w-auto dark:block" />
    <span className="min-w-0 leading-none group-data-[state=closed]/rail:sr-only">
      <span className="block truncate font-semibold">{SITE_NAME}</span>{' '}
      <span className="mt-1 block text-xs font-semibold tracking-eyebrow text-sidebar-foreground/65 uppercase">
        Admin
      </span>
    </span>
  </Link>
)

export default AdminLogo
