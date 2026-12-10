import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { myQuotePdfHandler, serverError } from '@/test/handlers/account'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import DownloadQuotePdf from './DownloadQuotePdf'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }))

const ID = '3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f'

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

const renderButton = () =>
  renderWithQuery(
    <>
      <DownloadQuotePdf id={ID} number="QT-2026-0031" />
      <Toaster />
    </>,
  )

describe('DownloadQuotePdf (spec M5-02 AC-6)', () => {
  it('asks once, is off and says "Downloading…" meanwhile, then saves QT-2026-0031.pdf', async () => {
    const { held, release } = holdAnswer()
    const pdf = myQuotePdfHandler(async () => {
      await held
      return new HttpResponse('%PDF-1.7', { headers: { 'content-type': 'application/pdf' } })
    })
    server.use(pdf.handler)
    renderButton()

    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }))

    const busy = await screen.findByRole('button', { name: 'Downloading…' })
    expect(busy).toBeDisabled()
    await userEvent.click(busy)
    release()
    expect(await screen.findByRole('button', { name: 'Download PDF' })).toBeEnabled()
    expect(pdf.requests).toHaveLength(1)
    expect(new URL(pdf.requests[0]!.url).pathname).toBe(`/api/v1/me/quotes/${ID}/pdf`)
    expect(saved).toEqual([{ name: 'QT-2026-0031.pdf', href: 'blob:pdf' }])
  })

  it('shows a toast and saves nothing when the PDF fails', async () => {
    server.use(myQuotePdfHandler(serverError).handler)
    renderButton()

    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }))

    expect(await screen.findByText('We could not download the PDF')).toBeInTheDocument()
    expect(screen.getByText('Please try again in a minute.')).toBeInTheDocument()
    expect(saved).toEqual([])
  })

  it('shows the same toast when the network is down', async () => {
    server.use(myQuotePdfHandler(() => HttpResponse.error()).handler)
    renderButton()

    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }))

    expect(await screen.findByText('We could not download the PDF')).toBeInTheDocument()
  })
})
