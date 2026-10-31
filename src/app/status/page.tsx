import { ApiStatusContainer } from '@/features/system-status/containers/ApiStatusContainer'
import type { Metadata } from 'next'

// Technical page: proves the deployed web app reaches the API. Kept out of search.
export const metadata = {
  title: 'API status',
  robots: { index: false, follow: false },
} satisfies Metadata

export default function StatusPage() {
  return <ApiStatusContainer />
}
