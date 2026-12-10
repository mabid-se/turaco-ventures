import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { cashPayment, myReceiptHandler, serverError, walletPayment } from '@/test/handlers/account'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import ReceiptButton from './ReceiptButton'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }))

// jsdom has no object URLs; the browser API is stubbed so the saved file can be checked.
const saved: { name: string; href: string }[] = []
beforeEach(() => {
  saved.length = 0
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:pdf', revokeObjectURL: vi.fn() }))
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    saved.push({ name: this.download, href: this.href })
  })
})
afterEach(() => {
  toast.dismiss()
  vi.restoreAllMocks()
})

const renderButtons = () =>
  renderWithQuery(
    <>
      <ReceiptButton payment={walletPayment()} />
      <ReceiptButton payment={cashPayment()} compact />
      <Toaster />
    </>,
  )

describe('ReceiptButton (spec M5-04 AC-4, AC-9)', () => {
  it('asks once, shows "Downloading…" and is off only for its row, then saves RC-2026-0047.pdf', async () => {
    const { held, release } = holdAnswer()
    const receipt = myReceiptHandler(async () => {
      await held
      return new HttpResponse('%PDF-1.7', { headers: { 'content-type': 'application/pdf' } })
    })
    server.use(receipt.handler)
    renderButtons()

    await userEvent.click(screen.getByRole('button', { name: 'Download receipt RC-2026-0047' }))

    const busy = await screen.findByRole('button', { name: 'Downloading…' })
    expect(busy).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Download receipt RC-2026-0021' })).toBeEnabled()
    release()
    expect(await screen.findByRole('button', { name: 'Download receipt RC-2026-0047' })).toBeEnabled()
    expect(receipt.requests).toHaveLength(1)
    expect(new URL(receipt.requests[0]!.url).pathname).toBe(
      '/api/v1/me/payments/d4e5f6a7-b8c9-4d0e-8f1a-2b3c4d5e6f70/receipt',
    )
    expect(saved).toEqual([{ name: 'RC-2026-0047.pdf', href: 'blob:pdf' }])
  })

  it.each([
    ['404', () => new HttpResponse(null, { status: 404 })],
    ['500', serverError],
    ['a network failure', () => HttpResponse.error()],
  ])('shows a toast and saves nothing on %s', async (_, failure) => {
    server.use(myReceiptHandler(failure).handler)
    renderButtons()

    await userEvent.click(screen.getByRole('button', { name: 'Download receipt RC-2026-0021' }))

    expect(await screen.findByText('We could not download the receipt')).toBeInTheDocument()
    expect(screen.getByText('Please try again in a minute.')).toBeInTheDocument()
    expect(saved).toEqual([])
  })
})
