import VerifyEmail from '@/app/(auth)/verify-email/_components/VerifyEmail'
import { type AuthPageProps, authPageMetadata, safeNextPath, searchParam } from '@/lib/auth'

export const metadata = authPageMetadata('Verify your email')

/** `/verify-email?next=<path>&error=<code>` (spec M2-01 AC-5): Better Auth's verify link redirects here. */
const VerifyEmailPage = async ({ searchParams }: AuthPageProps) => {
  const params = await searchParams
  return <VerifyEmail error={searchParam(params.error)} next={safeNextPath(searchParam(params.next))} />
}

export default VerifyEmailPage
