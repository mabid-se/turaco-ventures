'use client'

import ErrorState from '@/app/_components/shared/ErrorState'
import { useRouter } from 'next/navigation'

/** ErrorState whose "Try again" reloads the page's server data (spec M1-01 AC-7, AC-8). */
const RetryErrorState = ({ title, message }: { title: string; message: string }) => {
  const router = useRouter()
  return <ErrorState title={title} message={message} onRetry={() => router.refresh()} />
}

export default RetryErrorState
