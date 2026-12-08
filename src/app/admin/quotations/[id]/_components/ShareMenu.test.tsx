import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import type { Role } from '@/lib/auth'
import type { QuotationDetail } from '@/lib/quotation-builder'
import { quotationPdfHandler, whatsappTextHandler } from '@/test/handlers/quotation-actions'
import { draftQuotation } from '@/test/handlers/quotations'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import ShareMenu from './ShareMenu'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }))

// jsdom has no object URLs or downloads; the browser API is stubbed.
beforeEach(() => {
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:pdf', revokeObjectURL: vi.fn() }))
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
})
afterEach(() => {
  toast.dismiss()
  vi.restoreAllMocks()
})

const SENT = draftQuotation({ status: 'sent', sentAt: '2026-11-16T10:00:00.000Z' })

function showMenu({
  quotation = SENT,
  role = 'sales',
  pdf = quotationPdfHandler(),
}: { quotation?: QuotationDetail; role?: Role; pdf?: ReturnType<typeof quotationPdfHandler> } = {}) {
  server.use(pdf.handler, whatsappTextHandler().handler)
  renderWithQuery(
    <>
      <ShareMenu quotation={quotation} role={role} />
      <Toaster />
    </>,
  )
  return { pdf }
}

const openMenu = () => userEvent.click(screen.getByRole('button', { name: 'Share' }))
const menu = () => screen.getByRole('menu')
const item = (name: RegExp) => within(menu()).getByRole('menuitem', { name })

describe('ShareMenu, the items (spec M4-04 AC-1, AC-8)', () => {
  it('offers the PDF with its file name and the share link', async () => {
    showMenu()

    await openMenu()

    expect(item(/^Download PDF/)).toHaveTextContent('QT-2026-0014.pdf')
    expect(item(/^Share link/)).toHaveTextContent('A page the customer opens, no sign-in')
  })

  it('reminds staff that a draft is still a draft (M4-05 Q1 B)', async () => {
    showMenu({ quotation: draftQuotation() })

    await openMenu()

    expect(within(menu()).getByText('Still a draft: mark it as sent once the customer has it.')).toBeInTheDocument()
  })

  it('has no draft reminder on a sent quotation', async () => {
    showMenu()

    await openMenu()

    expect(within(menu()).queryByText(/Still a draft/)).not.toBeInTheDocument()
  })

  it.each(['operations', 'accounts'] as const)('offers %s the PDF but no share link', async (role) => {
    showMenu({ role })

    await openMenu()

    expect(item(/^Download PDF/)).toBeInTheDocument()
    expect(within(menu()).queryByRole('menuitem', { name: /^Share link/ })).not.toBeInTheDocument()
  })

  it.each(['super_admin', 'admin', 'sales', 'operations', 'accounts'] as const)(
    'offers %s the WhatsApp text (M4-05 AC-1)',
    async (role) => {
      showMenu({ role })

      await openMenu()

      expect(item(/^WhatsApp text/)).toHaveTextContent('English or Urdu, to copy or send')
    },
  )

  it('opens the WhatsApp text dialog (M4-05 AC-2)', async () => {
    showMenu()

    await openMenu()
    await userEvent.click(item(/^WhatsApp text/))

    expect(await screen.findByRole('dialog', { name: 'WhatsApp text' })).toBeInTheDocument()
  })

  it('opens the Share link dialog', async () => {
    showMenu()

    await openMenu()
    await userEvent.click(item(/^Share link/))

    expect(await screen.findByRole('dialog', { name: 'Share link' })).toBeInTheDocument()
  })
})

describe('ShareMenu, Download PDF (spec M4-04 AC-2, AC-3, Error behavior)', () => {
  it('asks for the PDF once and says it is downloading', async () => {
    const held = holdAnswer()
    const { pdf } = showMenu({
      pdf: quotationPdfHandler(async () => {
        await held.held
        return new HttpResponse(new Blob(['%PDF-1.4']), { headers: { 'Content-Type': 'application/pdf' } })
      }),
    })

    await openMenu()
    await userEvent.click(item(/^Download PDF/))

    expect(await screen.findByText('Downloading QT-2026-0014.pdf')).toBeInTheDocument()
    expect(
      screen.getByText('The PDF has the logo, the services, the total, the validity date and the terms.'),
    ).toBeInTheDocument()
    await openMenu()
    await userEvent.click(item(/^Download PDF/))
    held.release()
    await waitFor(() => expect(pdf.requests).toHaveLength(1))
  })

  it('says the PDF could not be made when the server fails', async () => {
    showMenu({ pdf: quotationPdfHandler(() => HttpResponse.json({}, { status: 500 })) })

    await openMenu()
    await userEvent.click(item(/^Download PDF/))

    expect(await screen.findByText('We could not make the PDF')).toBeInTheDocument()
    expect(screen.getByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
  })

  it('says the quotation was not found on a 404', async () => {
    showMenu({ pdf: quotationPdfHandler(() => apiError(404, 'Quotation not found')) })

    await openMenu()
    await userEvent.click(item(/^Download PDF/))

    expect(await screen.findByText('Quotation not found')).toBeInTheDocument()
    expect(screen.getByText('It may be on a lead that is not yours, or the link is wrong.')).toBeInTheDocument()
  })
})
