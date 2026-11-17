import ExpiredCard from '@/app/(auth)/verify-email/_components/ExpiredCard'
import VerifiedCard from '@/app/(auth)/verify-email/_components/VerifiedCard'

/**
 * Where the link in the sign-up email lands (spec M2-01 AC-5). Better Auth adds `?error=` (TOKEN_EXPIRED,
 * INVALID_TOKEN, USER_NOT_FOUND) when the link failed; without it the email is verified.
 */
const VerifyEmail = ({ error, next }: { error: string | null; next: string | null }) => {
  if (error) return <ExpiredCard next={next} />
  return <VerifiedCard next={next} />
}

export default VerifyEmail
