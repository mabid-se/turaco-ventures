import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { quotationKey } from '@/hooks/use-quotations'
import type { Role } from '@/lib/auth'
import type { QuotationDetail } from '@/lib/quotation-builder'
import { changeStatusHandler, duplicateQuotationHandler } from '@/test/handlers/quotation-actions'
import { draftQuotation, NEW_QUOTATION_ID, QUOTATION_ID } from '@/test/handlers/quotations'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import QuotationActions from './QuotationActions'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, replace: vi.fn() }) }))
afterEach(() => {
  toast.dismiss()
  push.mockClear()
})

const SENT = draftQuotation({ status: 'sent', sentAt: '2026-11-16T10:00:00.000Z' })

type Options = {
  quotation?: QuotationDetail
  role?: Role
  hasUnsavedChanges?: boolean
  status?: ReturnType<typeof changeStatusHandler>
  duplicate?: ReturnType<typeof duplicateQuotationHandler>
}

function showActions(options: Options = {}) {
  const { quotation = draftQuotation(), role = 'sales', hasUnsavedChanges = false } = options
  const status = options.status ?? changeStatusHandler()
  const duplicate = options.duplicate ?? duplicateQuotationHandler()
  server.use(status.handler, duplicate.handler)
  const view = renderWithQuery(
    <>
      <QuotationActions quotation={quotation} role={role} hasUnsavedChanges={hasUnsavedChanges} />
      <Toaster />
    </>,
  )
  return { ...view, status, duplicate }
}

const button = (name: string) => screen.getByRole('button', { name })
const dialog = () => screen.getByRole('alertdialog')
const bodyOf = async (request: Request) => (await request.clone().json()) as { status: string }

describe('QuotationActions, the buttons for each status (spec M4-11 AC-6, AC-7, AC-8)', () => {
  it('offers "Mark as sent" and "Duplicate" on a draft', () => {
    showActions()

    expect(button('Mark as sent')).toBeEnabled()
    expect(button('Duplicate')).toBeEnabled()
    expect(screen.queryByRole('button', { name: 'Mark accepted' })).not.toBeInTheDocument()
  })

  it('offers "Mark accepted", "Mark rejected" and "Duplicate" on a sent quotation', () => {
    showActions({ quotation: SENT })

    expect(button('Mark accepted')).toBeInTheDocument()
    expect(button('Mark rejected')).toBeInTheDocument()
    expect(button('Duplicate')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Mark as sent' })).not.toBeInTheDocument()
  })

  it.each(['accepted', 'rejected', 'expired'] as const)('offers only "Duplicate" on an %s quotation', (status) => {
    showActions({ quotation: draftQuotation({ status }) })

    expect(screen.getAllByRole('button').map((item) => item.textContent)).toEqual(['Duplicate'])
  })

  it.each(['operations', 'accounts'] as const)('shows %s no buttons (AC-10)', (role) => {
    showActions({ quotation: SENT, role })

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('turns "Mark as sent" off while the draft has unsaved changes', () => {
    showActions({ hasUnsavedChanges: true })

    expect(button('Mark as sent')).toBeDisabled()
    expect(button('Mark as sent')).toHaveAccessibleDescription('Save the draft first.')
  })
})

describe('QuotationActions, marking the status (spec M4-11 AC-6, AC-7, Q1 A)', () => {
  it('asks first, then marks a draft as sent once while busy, and shows the toast', async () => {
    const held = holdAnswer()
    const status = changeStatusHandler(async () => {
      await held.held
      return HttpResponse.json(draftQuotation({ status: 'sent', sentAt: '2026-12-09T10:00:00.000Z' }))
    })
    const { client } = showActions({ status })

    await userEvent.click(button('Mark as sent'))
    expect(within(dialog()).getByRole('heading', { name: 'Mark QT-2026-0014 as sent?' })).toBeInTheDocument()
    expect(within(dialog()).getByText('This cannot be undone.')).toBeInTheDocument()
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Mark as sent' }))

    expect(within(dialog()).getByRole('button', { name: 'Marking...' })).toBeDisabled()
    held.release()
    expect(await screen.findByText('QT-2026-0014 marked as sent')).toBeInTheDocument()
    expect(status.requests).toHaveLength(1)
    expect(await bodyOf(status.requests[0]!)).toEqual({ status: 'sent' })
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(client.getQueryData<QuotationDetail>(quotationKey(QUOTATION_ID))?.status).toBe('sent')
  })

  it('sends nothing when the confirm is cancelled', async () => {
    const { status } = showActions()

    await userEvent.click(button('Mark as sent'))
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Cancel' }))

    expect(status.requests).toHaveLength(0)
  })

  it.each([
    ['Mark accepted', 'accepted', 'Mark QT-2026-0014 as accepted?', 'QT-2026-0014 marked as accepted'],
    ['Mark rejected', 'rejected', 'Mark QT-2026-0014 as rejected?', 'QT-2026-0014 marked as rejected'],
  ])('confirms "%s" and sends %s', async (name, value, title, toastText) => {
    const { status } = showActions({ quotation: SENT })

    await userEvent.click(button(name))
    expect(within(dialog()).getByRole('heading', { name: title })).toBeInTheDocument()
    await userEvent.click(within(dialog()).getByRole('button', { name }))

    expect(await screen.findByText(toastText)).toBeInTheDocument()
    expect(await bodyOf(status.requests[0]!)).toEqual({ status: value })
  })
})

describe('QuotationActions, refused and failed changes (spec M4-11 AC-9, Error behavior)', () => {
  it("shows the API's 409 message and loads the quotation again", async () => {
    const { client } = showActions({
      status: changeStatusHandler(() => apiError(409, 'Change the validity date before sending')),
    })
    client.setQueryData(quotationKey(QUOTATION_ID), draftQuotation())

    await userEvent.click(button('Mark as sent'))
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Mark as sent' }))

    expect(await screen.findByText('Change the validity date before sending')).toBeInTheDocument()
    await waitFor(() => expect(client.getQueryState(quotationKey(QUOTATION_ID))?.isInvalidated).toBe(true))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
  })

  it('says the change failed on a server or network error', async () => {
    showActions({ status: changeStatusHandler(() => HttpResponse.json({}, { status: 500 })) })

    await userEvent.click(button('Mark as sent'))
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Mark as sent' }))

    expect(await screen.findByText('We could not change the quotation')).toBeInTheDocument()
    expect(screen.getByText('Please try again in a minute.')).toBeInTheDocument()
  })
})

describe('QuotationActions, Duplicate (spec M4-11 AC-8)', () => {
  it('copies the quotation once, shows the toast and opens the new draft', async () => {
    const { duplicate } = showActions({ quotation: SENT })

    await userEvent.click(button('Duplicate'))

    expect(await screen.findByText('Copied to a new draft, QT-2026-0015')).toBeInTheDocument()
    expect(screen.getByText('Same lead, lines and prices. It opens now.')).toBeInTheDocument()
    expect(duplicate.requests).toHaveLength(1)
    expect(push).toHaveBeenCalledWith(`/admin/quotations/${NEW_QUOTATION_ID}`)
  })

  it('turns Duplicate off while it runs', async () => {
    const held = holdAnswer()
    showActions({
      duplicate: duplicateQuotationHandler(async () => {
        await held.held
        return HttpResponse.json(draftQuotation({ id: NEW_QUOTATION_ID, number: 'QT-2026-0015' }), { status: 201 })
      }),
    })

    await userEvent.click(button('Duplicate'))

    expect(button('Duplicating')).toBeDisabled()
    held.release()
    await screen.findByText('Copied to a new draft, QT-2026-0015')
  })

  it('says the copy failed', async () => {
    showActions({ duplicate: duplicateQuotationHandler(() => HttpResponse.json({}, { status: 500 })) })

    await userEvent.click(button('Duplicate'))

    expect(await screen.findByText('We could not change the quotation')).toBeInTheDocument()
    expect(push).not.toHaveBeenCalled()
  })
})
