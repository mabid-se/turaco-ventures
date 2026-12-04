import type { components } from '@/lib/api/generated/schema'
import { z } from 'zod'

// A vendor's bank accounts and wallets (spec M3-02b AC-6 to AC-9, API M3-01b, decision 30): the texts of the mockup
// `m3-02`, the row rules and the body that replaces the whole list.

export type BankAccount = components['schemas']['VendorBankAccountDto']
type BankAccountInput = components['schemas']['VendorBankAccountInputDto']
export type BankAccountsBody = components['schemas']['ReplaceVendorBankAccountsDto']

/** A row of the list being edited: a saved account keeps its id, a new one has none yet. */
export type BankAccountDraft = Omit<BankAccount, 'id' | 'branch' | 'notes'> & {
  id?: string
  branch?: string | null
  notes?: string | null
}

/** The most accounts a vendor may have (API M3-01b). */
export const MAX_BANK_ACCOUNTS = 10

/** Spaces and dashes are removed when saved (the mockup's hint), as the API does. */
export const normalizeAccountNumber = (value: string) => value.replace(/[\s-]/g, '')

const ACCOUNT_NUMBER = /^[A-Za-z0-9]{6,34}$/
const MOBILE_WALLET = /^03\d{9}$/

/** An IBAN in groups of four ("PK36 MEZN 0001 …"), a wallet's mobile number as "0300 1234567", anything else as is. */
export function displayAccountNumber(value: string) {
  if (MOBILE_WALLET.test(value)) return `${value.slice(0, 4)} ${value.slice(4)}`
  if (/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(value)) return value.replace(/(.{4})(?=.)/g, '$1 ')
  return value
}

/** "Meezan Bank (default) · 2 accounts": the card's summary and the At a glance line (AC-6). */
export function bankAccountsLine(accounts: readonly BankAccountDraft[]) {
  const first = accounts[0]
  if (!first) return 'No bank accounts or wallets yet.'
  const count = accounts.length === 1 ? '1 account' : `${accounts.length} accounts`
  return `${first.bankName} (default) · ${count}`
}

/** The row dialog's fields (AC-8); `others` are the normalized numbers of the other rows in the list. */
export const accountFormSchema = (others: readonly string[]) =>
  z.object({
    bankName: z.string().trim().min(1, 'Enter the bank or wallet name').max(100, 'Use 100 characters or fewer'),
    accountTitle: z.string().trim().min(1, 'Enter the account title').max(120, 'Use 120 characters or fewer'),
    accountNumber: z
      .string()
      .transform(normalizeAccountNumber)
      .refine((value) => ACCOUNT_NUMBER.test(value), 'Enter 6 to 34 letters or digits')
      .refine((value) => !others.includes(value), 'This account number is already in the list'),
    branch: z.string().trim().max(100, 'Use 100 characters or fewer'),
    notes: z.string().trim().max(500, 'Use 500 characters or fewer'),
  })

export type AccountFormInput = z.input<ReturnType<typeof accountFormSchema>>
export type AccountFormValues = z.output<ReturnType<typeof accountFormSchema>>

/** The row dialog's starting values: a saved or edited row, or empty for "Add account or wallet". */
export const accountDefaults = (draft?: BankAccountDraft): AccountFormInput => ({
  bankName: draft?.bankName ?? '',
  accountTitle: draft?.accountTitle ?? '',
  accountNumber: draft?.accountNumber ?? '',
  branch: draft?.branch ?? '',
  notes: draft?.notes ?? '',
})

/**
 * The generated client types `branch` and `notes` as objects (the API's OpenAPI lacks `type: string` on them), while
 * the API takes text. The cast stays in this one place until the API's schema is fixed.
 */
const asText = (value: string) => value as unknown as BankAccountInput['branch']

/** The whole list in order for `PUT …/bank-accounts` (AC-7): kept rows with their id, empty optional fields left out. */
export function bankAccountsBody(rows: readonly BankAccountDraft[]): BankAccountsBody {
  return {
    bankAccounts: rows.map((row) => {
      const branch = row.branch?.trim()
      const notes = row.notes?.trim()
      return {
        ...(row.id && { id: row.id }),
        bankName: row.bankName.trim(),
        accountTitle: row.accountTitle.trim(),
        accountNumber: normalizeAccountNumber(row.accountNumber),
        ...(branch && { branch: asText(branch) }),
        ...(notes && { notes: asText(notes) }),
      }
    }),
  }
}
