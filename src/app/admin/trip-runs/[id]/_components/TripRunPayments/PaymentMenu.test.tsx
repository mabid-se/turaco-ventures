import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { paymentListHandler, paymentReceiptHandler, paymentText, paymentTextHandler } from '@/test/handlers/payments'
import { apiFailure, tripRun } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import TripRunPayments from '.'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

type Answer = (request: Request) => Response | Promise<Response>

// jsdom has no object URLs; the browser API is stubbed so the saved file can be checked.
const saved: string[] = []
beforeEach(() => {
  saved.length = 0
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:pdf', revokeObjectURL: vi.fn() }))
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    saved.push(this.download)
  })
})
afterEach(() => {
  toast.dismiss()
  vi.restoreAllMocks()
})

function showMenu({ receipt, text }: { receipt?: Answer; text?: Answer } = {}) {
  const pdf = paymentReceiptHandler(receipt)
  const texts = paymentTextHandler(text)
  server.use(paymentListHandler().handler, pdf.handler, texts.handler)
  renderWithQuery(
    <>
      <TripRunPayments run={tripRun()} role="sales" page={1} onPageChange={vi.fn()} />
      <Toaster />
    </>,
  )
  return { pdf, texts }
}

const choose = async (item: string) => {
  await userEvent.click((await screen.findAllByRole('button', { name: 'Actions for RC-2026-0052' }))[0]!)
  await userEvent.click(await screen.findByRole('menuitem', { name: item }))
}
const whatsapp = async () => {
  await choose('WhatsApp text')
  return screen.findByRole('dialog', { name: 'WhatsApp text' })
}

describe('PaymentMenu, the receipt PDF (spec M6-05 AC-9)', () => {
  it("saves the API's PDF under the receipt number, with a toast", async () => {
    const { pdf } = showMenu()

    await choose('Download receipt')

    expect(await screen.findByText('Downloading RC-2026-0052.pdf')).toBeInTheDocument()
    expect(
      screen.getByText('The receipt shows the trip, the amount, paid so far and the balance due.'),
    ).toBeInTheDocument()
    await vi.waitFor(() => expect(saved).toEqual(['RC-2026-0052.pdf']))
    expect(pdf.requests).toHaveLength(1)
  })

  it('says when the download failed', async () => {
    showMenu({ receipt: () => HttpResponse.error() })

    await choose('Download receipt')

    expect(await screen.findByText('We could not download the receipt')).toBeInTheDocument()
    expect(saved).toEqual([])
  })
})

describe('PaymentMenu, the WhatsApp text (spec M6-05 AC-10)', () => {
  it('names the receipt and the customer, and shows the English text to change', async () => {
    showMenu()
    const dialog = within(await whatsapp())

    expect(
      dialog.getByText('Receipt RC-2026-0052 for Farhan Malik. Opens WhatsApp, where you pick the chat.'),
    ).toBeInTheDocument()
    expect(await dialog.findByRole('textbox', { name: 'English text' })).toHaveValue(paymentText('en'))
  })

  it('loads the Urdu text on its tab, right to left', async () => {
    const { texts } = showMenu()
    const dialog = within(await whatsapp())

    await dialog.findByRole('textbox', { name: 'English text' })
    await userEvent.click(dialog.getByRole('tab', { name: 'اردو Urdu' }))

    const urdu = await dialog.findByRole('textbox', { name: 'Urdu text' })
    expect(urdu).toHaveValue(paymentText('ur'))
    expect(urdu).toHaveAttribute('dir', 'rtl')
    expect(texts.requests.map((request) => new URL(request.url).searchParams.get('lang'))).toEqual(['en', 'ur'])
  })

  it('copies the text and opens WhatsApp without a number', async () => {
    const user = userEvent.setup()
    showMenu()
    const dialog = within(await whatsapp())
    await dialog.findByRole('textbox', { name: 'English text' })

    await user.click(dialog.getByRole('button', { name: 'Copy text' }))

    expect(await screen.findByText('WhatsApp text copied')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe(paymentText('en'))
    expect(dialog.getByRole('link', { name: 'Open in WhatsApp' })).toHaveAttribute(
      'href',
      `https://wa.me/?text=${encodeURIComponent(paymentText('en'))}`,
    )
  })

  it('offers Try again when the text fails, and says a payment gone is not found', async () => {
    let status = 500
    showMenu({ text: () => (status === 404 ? apiFailure(404, 'Payment not found') : HttpResponse.error()) })
    const dialog = within(await whatsapp())

    expect(await dialog.findByText('We could not load the text')).toBeInTheDocument()
    status = 404
    await userEvent.click(dialog.getByRole('button', { name: 'Try again' }))
    expect(await dialog.findByText('Payment not found')).toBeInTheDocument()
  })
})
