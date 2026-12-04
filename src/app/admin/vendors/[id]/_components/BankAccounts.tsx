'use client'

import ErrorState from '@/app/_components/shared/ErrorState'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { useBankAccounts } from '@/hooks/use-vendor-bank-accounts'
import { type BankAccount, displayAccountNumber } from '@/lib/vendor-bank-accounts'
import { Copy } from 'lucide-react'
import { toast } from 'sonner'

type BankAccountsProps = {
  accounts: ReturnType<typeof useBankAccounts>
  /** The super admin and accounts change the list; operations only read it (spec M3-02b AC-10). */
  canEdit: boolean
}

const copyNumber = async (account: BankAccount) => {
  await navigator.clipboard.writeText(account.accountNumber)
  toast.success('Account number copied')
}

/** One account: bank or wallet, the default badge, title and branch, the number with Copy, and the notes (AC-6). */
const AccountRow = ({ account, isDefault }: { account: BankAccount; isDefault: boolean }) => (
  <li className="grid gap-1 px-4 py-3">
    <p className="flex flex-wrap items-center gap-2 font-semibold">
      {account.bankName}
      {isDefault && <Badge variant="secondary">Default</Badge>}
    </p>
    <p className="text-sm text-muted-foreground">
      {[account.accountTitle, account.branch].filter(Boolean).join(' · ')}
    </p>
    <p className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-sm tabular-nums">{displayAccountNumber(account.accountNumber)}</span>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Copy the ${account.bankName} account number`}
        onClick={() => void copyNumber(account)}
      >
        <Copy aria-hidden="true" />
        Copy
      </Button>
    </p>
    {account.notes && <p className="text-sm whitespace-pre-line">{account.notes}</p>}
  </li>
)

/**
 * The read view of "Bank accounts and wallets" (spec M3-02b AC-6, AC-10; mockup `m3-02`): loading, the load error, none
 * yet, or the accounts in order with the first as the default.
 */
const BankAccounts = ({ accounts, canEdit }: BankAccountsProps) => {
  if (accounts.isError) {
    return (
      <ErrorState
        title="We could not load the bank accounts"
        message="We could not reach the server. Please try again in a minute."
        onRetry={() => void accounts.refetch()}
      />
    )
  }
  if (!accounts.data) {
    return (
      <div aria-busy="true" className="grid gap-2">
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    )
  }
  return (
    <div className="grid gap-3">
      {accounts.data.length === 0 && canEdit && (
        <p className="text-sm text-muted-foreground">
          No bank accounts or wallets yet. Add the one this vendor is paid in.
        </p>
      )}
      {accounts.data.length === 0 && !canEdit && (
        <p className="text-sm text-muted-foreground">No bank accounts or wallets yet.</p>
      )}
      {accounts.data.length > 0 && (
        <ul className="divide-y rounded-xl border">
          {accounts.data.map((account, index) => (
            <AccountRow key={account.id} account={account} isDefault={index === 0} />
          ))}
        </ul>
      )}
      {!canEdit && (
        <p className="text-sm text-muted-foreground">Read only. The super admin and accounts change these.</p>
      )}
    </div>
  )
}

export default BankAccounts
