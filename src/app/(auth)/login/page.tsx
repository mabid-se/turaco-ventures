import LoginForm from '@/app/(auth)/login/_components/LoginForm'
import { type AuthPageProps, authPageMetadata, safeNextPath, searchParam } from '@/lib/auth'
import { redirectIfSignedIn } from '@/lib/auth/signed-in'

export const metadata = authPageMetadata('Sign in')

/**
 * `/login?next=<path>` (spec M2-01 AC-2): staff and customers sign in here; signed in, it moves on (M2-01c). Google and
 * Facebook return here too, with `?error=<code>` when they fail (spec M2-02 AC-3, AC-5).
 */
const LoginPage = async ({ searchParams }: AuthPageProps) => {
  const params = await searchParams
  const next = safeNextPath(searchParam(params.next))
  await redirectIfSignedIn(next)
  return <LoginForm next={next} socialError={searchParam(params.error)} />
}

export default LoginPage
