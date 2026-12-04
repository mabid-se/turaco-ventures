'use client'

import { useSignInOn, vendorDetailKey } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { BankAccountsBody } from '@/lib/vendor-bank-accounts'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// A vendor's bank accounts and wallets (spec M3-02b AC-6 to AC-10, API M3-01b): read with their own query, saved as
// one whole list.

const accountsKey = (id: string) => [...vendorDetailKey(id), 'bank-accounts']

/** The accounts in order; not asked for at all when the role may not see them (admin, sales). */
export function useBankAccounts(id: string, enabled: boolean) {
  const accounts = useQuery({
    queryKey: accountsKey(id),
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/admin/vendors/{id}/bank-accounts', { params: { path: { id } } })),
    select: (answer) => answer.data,
    enabled,
  })
  useSignInOn([accounts.error])
  return accounts
}

/** "Save accounts" (AC-7, AC-9): one `PUT` with the whole list; its answer becomes the list. */
export function useSaveBankAccounts(id: string) {
  const client = useQueryClient()
  const save = useMutation({
    mutationFn: (body: BankAccountsBody) =>
      apiRequest(() =>
        sessionApiClient.PUT('/api/v1/admin/vendors/{id}/bank-accounts', { params: { path: { id } }, body }),
      ),
    onSuccess: (answer) => client.setQueryData(accountsKey(id), answer),
  })
  useSignInOn([save.error])
  return save
}
