import LoginForm from '@/app/(auth)/login/_components/LoginForm'
import { type AuthPageProps, authPageMetadata, safeNextPath, searchParam } from '@/lib/auth'

export const metadata = authPageMetadata('Sign in')

/** `/login?next=<path>` (spec M2-01 AC-2): staff and customers sign in on the same page. */
const LoginPage = async ({ searchParams }: AuthPageProps) => {
  const next = safeNextPath(searchParam((await searchParams).next))
  return <LoginForm next={next} />
}

export default LoginPage
