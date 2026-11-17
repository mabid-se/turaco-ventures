import RegisterForm from '@/app/(auth)/register/_components/RegisterForm'
import { type AuthPageProps, authPageMetadata, safeNextPath, searchParam } from '@/lib/auth'

export const metadata = authPageMetadata('Create your account')

/** `/register?next=<path>` (spec M2-01 AC-4): customers create an account; the next page survives verification. */
const RegisterPage = async ({ searchParams }: AuthPageProps) => {
  const next = safeNextPath(searchParam((await searchParams).next))
  return <RegisterForm next={next} />
}

export default RegisterPage
