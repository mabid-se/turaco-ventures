import { describe, expect, it } from 'vitest'

import {
  accountFormSchema,
  type BankAccount,
  bankAccountsBody,
  bankAccountsLine,
  displayAccountNumber,
  normalizeAccountNumber,
} from './vendor-bank-accounts'

const meezan: BankAccount = {
  id: 'a1',
  bankName: 'Meezan Bank',
  accountTitle: 'Karim Baig',
  accountNumber: 'PK36MEZN0001234567890123',
  branch: 'Skardu Main Bazaar',
  notes: null,
}
const jazzCash: BankAccount = {
  id: 'a2',
  bankName: 'JazzCash',
  accountTitle: 'Karim Baig',
  accountNumber: '03001234567',
  branch: null,
  notes: 'For small payments on the trip',
}

const messagesOf = (values: unknown, others: string[] = []) => {
  const result = accountFormSchema(others).safeParse(values)
  return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message]))
}

describe('bank accounts and wallets (spec M3-02b)', () => {
  it('sums the list up with the default first (AC-6)', () => {
    expect(bankAccountsLine([meezan, jazzCash])).toBe('Meezan Bank (default) · 2 accounts')
    expect(bankAccountsLine([jazzCash])).toBe('JazzCash (default) · 1 account')
    expect(bankAccountsLine([])).toBe('No bank accounts or wallets yet.')
  })

  it('shows an IBAN in groups of four and a mobile wallet number as 0300 1234567 (AC-6)', () => {
    expect(displayAccountNumber('PK36MEZN0001234567890123')).toBe('PK36 MEZN 0001 2345 6789 0123')
    expect(displayAccountNumber('03001234567')).toBe('0300 1234567')
    expect(displayAccountNumber('1234567890')).toBe('1234567890')
  })

  it('removes spaces and dashes from the account number (AC-8)', () => {
    expect(normalizeAccountNumber(' PK36 MEZN-0001 2345 ')).toBe('PK36MEZN00012345')
  })

  it('asks for the bank or wallet, the title and a 6 to 34 character number, with the mockup words (AC-8)', () => {
    expect(messagesOf({ bankName: ' ', accountTitle: '', accountNumber: '12-34', branch: '', notes: '' })).toEqual({
      bankName: 'Enter the bank or wallet name',
      accountTitle: 'Enter the account title',
      accountNumber: 'Enter 6 to 34 letters or digits',
    })
    expect(messagesOf({ ...meezan, branch: '', notes: '', accountNumber: 'PK36 MEZN 0001 2345 6789 0123' })).toEqual({})
  })

  it('refuses a number that is already in the list, however it is typed (AC-8)', () => {
    const values = { ...jazzCash, branch: '', notes: '', accountNumber: '0300-123 4567' }

    expect(messagesOf(values, ['03001234567'])).toEqual({
      accountNumber: 'This account number is already in the list',
    })
  })

  it('sends the whole list in order, kept rows with their id and empty optional fields left out (AC-7)', () => {
    const added = { bankName: 'Easypaisa', accountTitle: 'Karim Baig', accountNumber: '0345 1234567', branch: ' ' }

    expect(bankAccountsBody([meezan, jazzCash, { ...added, notes: '' }])).toEqual({
      bankAccounts: [
        {
          id: 'a1',
          bankName: 'Meezan Bank',
          accountTitle: 'Karim Baig',
          accountNumber: 'PK36MEZN0001234567890123',
          branch: 'Skardu Main Bazaar',
        },
        {
          id: 'a2',
          bankName: 'JazzCash',
          accountTitle: 'Karim Baig',
          accountNumber: '03001234567',
          notes: 'For small payments on the trip',
        },
        { bankName: 'Easypaisa', accountTitle: 'Karim Baig', accountNumber: '03451234567' },
      ],
    })
  })
})
