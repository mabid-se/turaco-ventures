import ResetPasswordForm from '@/app/(auth)/reset-password/_components/ResetPasswordForm'
import { type AuthPageProps, authPageMetadata, searchParam } from '@/lib/auth'

export const metadata = authPageMetadata('Choose a new password')

/** `/reset-password?token=...` or `?error=INVALID_TOKEN` (spec M2-01 AC-7): Better Auth's reset link lands here. */
const ResetPasswordPage = async ({ searchParams }: AuthPageProps) => {
  const params = await searchParams
  const token = searchParam(params.error) ? null : searchParam(params.token)
  return <ResetPasswordForm token={token} />
}

export default ResetPasswordPage
