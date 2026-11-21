'use client'

import { authClient } from '@/lib/auth-client'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { ME_QUERY_KEY } from './use-me'

/**
 * Sign out from the header (spec M2-01 AC-9): the person stays on the page, the header turns signed out, and the
 * server render refreshes. A failed sign-out keeps the user and says so. It answers whether it worked (M2-01c AC-6).
 */
export function useSignOut() {
  const queryClient = useQueryClient()
  const router = useRouter()

  const signOut = async () => {
    let failed = false
    try {
      const { error } = await authClient.signOut()
      failed = Boolean(error)
    } catch {
      failed = true
    }
    if (failed) {
      toast.error('We could not sign you out. Please try again.')
      return false
    }
    queryClient.setQueryData(ME_QUERY_KEY, null)
    router.refresh()
    toast.success('You are signed out')
    return true
  }

  return { signOut }
}
