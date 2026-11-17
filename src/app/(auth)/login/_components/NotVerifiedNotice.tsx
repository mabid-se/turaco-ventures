import ResendLink from '@/app/(auth)/_components/ResendLink'
import { Mail } from 'lucide-react'

/**
 * "Please verify your email first" after a 403 EMAIL_NOT_VERIFIED (spec M2-01 AC-3). Better Auth sends no new link
 * by itself, so the person asks for one here.
 */
const NotVerifiedNotice = ({ email, next }: { email: string; next: string | null }) => (
  <div role="alert" className="mb-5 flex items-start gap-2 rounded-md border border-info/40 bg-info/10 p-3 text-sm">
    <Mail className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
    <div className="min-w-0 flex-1">
      <p className="font-semibold">Please verify your email first</p>
      <p className="mt-1 text-muted-foreground">
        We sent a link to {email} when you signed up. Open it, then sign in here.
      </p>
      <ResendLink email={email} next={next} />
    </div>
  </div>
)

export default NotVerifiedNotice
