import ForgotPasswordForm from '@/app/(auth)/forgot-password/_components/ForgotPasswordForm'
import { authPageMetadata } from '@/lib/auth'

export const metadata = authPageMetadata('Forgot your password?')

/** `/forgot-password` (spec M2-01 AC-7). */
const ForgotPasswordPage = () => <ForgotPasswordForm />

export default ForgotPasswordPage
