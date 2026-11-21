import ForgotPasswordForm from '@/app/(auth)/forgot-password/_components/ForgotPasswordForm'
import { type AuthPageProps, authPageMetadata, searchParam } from '@/lib/auth'
import { redirectIfSignedIn } from '@/lib/auth/signed-in'

export const metadata = authPageMetadata('Forgot your password?')

/** `/forgot-password` (spec M2-01 AC-7); a signed-in person moves on (spec M2-01c AC-1). */
const ForgotPasswordPage = async ({ searchParams }: AuthPageProps) => {
  await redirectIfSignedIn(searchParam((await searchParams).next))
  return <ForgotPasswordForm />
}

export default ForgotPasswordPage
