import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { apiError } from '@/test/handlers/staff-invites'
import {
  bankAccountsHandler,
  hotelOptionsHandler,
  KARIM,
  karimAccounts,
  saveBankAccountsHandler,
  vehicleOptionsHandler,
  vendorDetailHandler,
} from '@/test/handlers/vendors'
import { server } from '@/test/msw/server'
import { rememberSave } from '@/test/remember-save'
import { holdAnswer, renderWithQuery } from '@/test/render'

import VendorDetail from './VendorDetail'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

// Sonner keeps its toasts in one module-wide store: clear it, so a test never sees the last test's toast.
afterEach(() => {
  toast.dismiss()
})

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

type Access = { canEdit?: boolean; bank: 'edit' | 'read' | 'none' }

function showVendorPage({ canEdit = true, bank }: Access, accounts = bankAccountsHandler()) {
  server.use(
    vendorDetailHandler().handler,
    hotelOptionsHandler().handler,
    vehicleOptionsHandler().handler,
    accounts.handler,
  )
  renderWithQuery(
    <>
      <VendorDetail id={KARIM.id} canEdit={canEdit} bank={bank} />
      <Toaster />
    </>,
  )
  return accounts
}

const card = () => screen.getByRole('region', { name: 'Bank accounts and wallets' })
const loaded = async () => {
  await screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })
  await within(card()).findByText('Meezan Bank')
}

async function openEditor() {
  await loaded()
  await userEvent.click(within(card()).getByRole('button', { name: 'Edit bank accounts and wallets' }))
  return screen.getByRole('dialog', { name: 'Bank accounts and wallets' })
}

async function fillAccount(values: { bankName?: string; accountTitle?: string; accountNumber?: string }) {
  const row = screen.getByRole('dialog', { name: 'Account or wallet' })
  for (const [label, value] of [
    ['Bank or wallet', values.bankName],
    ['Account title', values.accountTitle],
    ['Account number or IBAN', values.accountNumber],
  ] as const) {
    if (value === undefined) continue
    const box = within(row).getByRole('textbox', { name: label })
    await userEvent.clear(box)
    await userEvent.type(box, value)
  }
  return row
}

describe('BankAccounts, the card (spec M3-02b AC-6)', () => {
  it('sums the accounts up and lists each with its title, number, branch, notes and the default first', async () => {
    showVendorPage({ bank: 'edit' })
    await loaded()

    expect(card()).toHaveTextContent('Meezan Bank (default) · 2 accounts')
    const rows = within(card()).getAllByRole('listitem')
    expect(rows[0]).toHaveTextContent('Meezan Bank')
    expect(rows[0]).toHaveTextContent('Default')
    expect(rows[0]).toHaveTextContent('Karim Baig · Skardu Main Bazaar')
    expect(rows[0]).toHaveTextContent('PK36 MEZN 0001 2345 6789 0123')
    expect(rows[1]).toHaveTextContent('0300 1234567')
    expect(rows[1]).toHaveTextContent('For small payments on the trip')
    expect(rows[1]).not.toHaveTextContent('Default')
    const glance = screen.getByRole('complementary', { name: 'At a glance' })
    expect(within(glance).getByRole('link', { name: 'Meezan Bank (default) · 2 accounts' })).toHaveAttribute(
      'href',
      '#panel-bank-accounts',
    )
  })

  it('copies an account number', async () => {
    const user = userEvent.setup()
    showVendorPage({ bank: 'read' })
    await loaded()

    await user.click(within(card()).getByRole('button', { name: 'Copy the Meezan Bank account number' }))

    expect(await navigator.clipboard.readText()).toBe('PK36MEZN0001234567890123')
  })

  it('says when there are none, and shows the load error with Try again', async () => {
    let answer = () => HttpResponse.error()
    showVendorPage(
      { bank: 'edit' },
      bankAccountsHandler(() => answer()),
    )

    expect(
      await within(await screen.findByRole('region', { name: 'Bank accounts and wallets' })).findByText(
        'We could not load the bank accounts',
      ),
    ).toBeInTheDocument()
    answer = () => HttpResponse.json({ data: [] })
    await userEvent.click(within(card()).getByRole('button', { name: 'Try again' }))
    expect(await within(card()).findByText('No bank accounts or wallets yet.')).toBeInTheDocument()
  })
})

describe('BankAccounts, editing the list (spec M3-02b AC-7 to AC-9)', () => {
  it('adds an account, moves it first and saves the whole list once, with the toast', async () => {
    const save = saveBankAccountsHandler()
    showVendorPage({ bank: 'edit' })
    rememberSave<object>(save, (saved) => bankAccountsHandler(() => HttpResponse.json(saved)))
    const dialog = await openEditor()
    expect(within(dialog).getByText('No changes yet')).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Save accounts' })).toBeDisabled()
    expect(dialog).toHaveTextContent('2 of 10')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Add account or wallet' }))
    const row = await fillAccount({ bankName: 'Easypaisa', accountTitle: 'Karim Baig', accountNumber: '0345-1234567' })
    await userEvent.click(within(row).getByRole('button', { name: 'Done' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Move Easypaisa up' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Move Easypaisa up' }))

    expect(within(dialog).getByText('You have unsaved changes')).toBeInTheDocument()
    expect(dialog).toHaveTextContent('3 of 10')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save accounts' }))

    expect(await screen.findByText('Bank accounts saved')).toBeInTheDocument()
    expect(screen.getByText('The first one is the default.')).toBeInTheDocument()
    expect(save.requests).toHaveLength(1)
    const sent = (await save.requests[0]!.json()) as { bankAccounts: { bankName: string; id?: string }[] }
    expect(sent.bankAccounts.map((account) => account.bankName)).toEqual(['Easypaisa', 'Meezan Bank', 'JazzCash'])
    expect(sent.bankAccounts[0]).toEqual({
      bankName: 'Easypaisa',
      accountTitle: 'Karim Baig',
      accountNumber: '03451234567',
    })
    expect(sent.bankAccounts[1]!.id).toBe(karimAccounts[0]!.id)
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Bank accounts and wallets' })).not.toBeInTheDocument(),
    )
    expect(card()).toHaveTextContent('Easypaisa (default) · 3 accounts')
  })

  it('edits and removes rows before the save', async () => {
    const save = saveBankAccountsHandler()
    server.use(save.handler)
    showVendorPage({ bank: 'edit' })
    const dialog = await openEditor()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Edit JazzCash' }))
    const row = await fillAccount({ accountTitle: 'Abbas Baig' })
    await userEvent.click(within(row).getByRole('button', { name: 'Done' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remove Meezan Bank' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save accounts' }))

    await screen.findByText('Bank accounts saved')
    expect(await save.requests[0]!.json()).toEqual({
      bankAccounts: [
        {
          id: karimAccounts[1]!.id,
          bankName: 'JazzCash',
          accountTitle: 'Abbas Baig',
          accountNumber: '03001234567',
          notes: 'For small payments on the trip',
        },
      ],
    })
  })

  it('checks a row with the mockup words, and refuses a number already in the list', async () => {
    showVendorPage({ bank: 'edit' })
    const dialog = await openEditor()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add account or wallet' }))
    const row = screen.getByRole('dialog', { name: 'Account or wallet' })

    await userEvent.click(within(row).getByRole('button', { name: 'Done' }))
    expect(within(row).getByText('Enter the bank or wallet name')).toBeInTheDocument()
    expect(within(row).getByText('Enter the account title')).toBeInTheDocument()
    expect(within(row).getByText('Enter 6 to 34 letters or digits')).toBeInTheDocument()

    await fillAccount({ bankName: 'JazzCash', accountTitle: 'Karim Baig', accountNumber: '0300 123 4567' })
    await userEvent.click(within(row).getByRole('button', { name: 'Done' }))
    expect(within(row).getByText('This account number is already in the list')).toBeInTheDocument()
  })

  it('stops at 10 accounts', async () => {
    const ten = Array.from({ length: 10 }, (_, index) => ({
      ...karimAccounts[0]!,
      id: `0000000${index}-1e2f-4a3b-8c4d-5e6f7a8b9c0d`,
      bankName: `Bank ${index + 1}`,
      accountNumber: `PK36MEZN000123456789012${index}`,
    }))
    showVendorPage(
      { bank: 'edit' },
      bankAccountsHandler(() => HttpResponse.json({ data: ten })),
    )
    await screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })
    await within(card()).findByText('Bank 1')
    await userEvent.click(within(card()).getByRole('button', { name: 'Edit bank accounts and wallets' }))
    const dialog = screen.getByRole('dialog', { name: 'Bank accounts and wallets' })

    expect(dialog).toHaveTextContent('10 of 10')
    expect(within(dialog).getByRole('button', { name: 'Add account or wallet' })).toBeDisabled()
  })

  it('shows "Saving", then keeps the dialog with the API message when the save fails', async () => {
    const held = holdAnswer()
    server.use(
      saveBankAccountsHandler(async () => {
        await held.held
        return apiError(400, 'Account number is not valid')
      }).handler,
    )
    showVendorPage({ bank: 'edit' })
    const dialog = await openEditor()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remove JazzCash' }))

    await userEvent.click(within(dialog).getByRole('button', { name: 'Save accounts' }))
    expect(await within(dialog).findByRole('button', { name: 'Saving' })).toBeDisabled()
    held.release()

    expect(await within(dialog).findByText('Account number is not valid')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Bank accounts and wallets' })).toBeInTheDocument()
  })
})

describe('BankAccounts, roles (spec M3-02b AC-10)', () => {
  it('shows operations the list read only', async () => {
    showVendorPage({ bank: 'read' })
    await loaded()

    expect(card()).toHaveTextContent('Read only. The super admin and accounts change these.')
    expect(within(card()).queryByRole('button', { name: 'Edit bank accounts and wallets' })).not.toBeInTheDocument()
  })

  it('lets accounts edit the list even though they only read the vendor', async () => {
    showVendorPage({ canEdit: false, bank: 'edit' })
    await loaded()

    expect(within(card()).getByRole('button', { name: 'Edit bank accounts and wallets' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit details' })).not.toBeInTheDocument()
  })

  it('never shows the card, its glance line or asks for the accounts for admin and sales', async () => {
    const accounts = showVendorPage({ canEdit: false, bank: 'none' })
    await screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })

    expect(screen.queryByRole('region', { name: 'Bank accounts and wallets' })).not.toBeInTheDocument()
    expect(screen.getByRole('complementary', { name: 'At a glance' })).not.toHaveTextContent('Bank accounts')
    expect(accounts.requests).toHaveLength(0)
  })
})
