import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import type { components } from '@/lib/api/generated/schema'
import { ADMIN_PAGE_LINK, isStaff, ROLE_LABELS } from '@/lib/auth'
import { initialsOf } from '@/lib/utils'
import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import AccountTabs from '../../_components/AccountTabs'

type Me = components['schemas']['MeResponseDto']

/**
 * The person's Google or Facebook photo, or their initials (decision 35). The name beside it says who it is, so the
 * image is silent; photos from outside hosts are shown as they are (`unoptimized`, as on the staff page).
 */
const BandAvatar = ({ user }: { user: Me }) => {
  if (user.image) {
    return (
      <Image
        src={user.image}
        alt=""
        width={80}
        height={80}
        unoptimized
        className="size-20 shrink-0 rounded-full object-cover shadow-lg"
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      className="grid size-20 shrink-0 place-items-center rounded-full bg-primary font-heading text-2xl font-semibold text-primary-foreground shadow-lg"
    >
      {initialsOf(user.name)}
    </span>
  )
}

/**
 * The navy profile band (spec M2-07 AC-1, AC-2; mockup m2-12): "Back to admin" for staff, the photo or initials,
 * "Your profile", the name, the email, the role badge for staff and the city when set. Customers also get the account
 * tabs (spec M5-01 AC-1); staff have no customer pages (AC-3).
 */
const ProfileBand = ({ user }: { user: Me }) => {
  const staff = isStaff(user.role)
  return (
    <section aria-labelledby="profile-name" className="relative isolate bg-inverse bg-topo text-inverse-foreground">
      <div className="mx-auto w-full max-w-page px-gutter pt-28 pb-28 lg:pt-32">
        {staff && (
          <Button asChild variant="outline-inverse" className="mb-6">
            <Link href={ADMIN_PAGE_LINK}>
              <ArrowLeft aria-hidden="true" />
              Back to admin
            </Link>
          </Button>
        )}
        <div className="flex flex-wrap items-center gap-5">
          <BandAvatar user={user} />
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-eyebrow text-primary uppercase">Your profile</p>
            <h1 id="profile-name" className="mt-1 text-h1 wrap-break-word">
              {user.name}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-inverse-muted">
              <span className="break-all">{user.email}</span>
              {staff && <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>}
              {user.city && <span>{user.city}</span>}
            </p>
          </div>
        </div>
        {!staff && <AccountTabs />}
      </div>
    </section>
  )
}

export default ProfileBand
