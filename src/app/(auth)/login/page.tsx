import LoginForm from '@/app/(auth)/login/_components/LoginForm'
import { type AuthPageProps, authPageMetadata, safeNextPath, searchParam } from '@/lib/auth'
import { redirectIfSignedIn } from '@/lib/auth/signed-in'

export const metadata = authPageMetadata('Sign in')

/** `/login?next=<path>` (spec M2-01 AC-2): staff and customers sign in here; signed in, it moves on (M2-01c). */
const LoginPage = async ({ searchParams }: AuthPageProps) => {
  const next = safeNextPath(searchParam((await searchParams).next))
  await redirectIfSignedIn(next)
  return <LoginForm next={next} />
}

export default LoginPage
