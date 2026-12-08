import { act, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { quotationKey } from '@/hooks/use-quotations'
import type { QuotationDetail } from '@/lib/quotation-builder'
import { NEW_SHARE_URL, quotationPdfHandler, shareLinkHandler } from '@/test/handlers/quotation-actions'
import { draftQuotation, QUOTATION_ID } from '@/test/handlers/quotations'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'

import { useCreateShareLink, useQuotationPdf } from './use-quotation-share'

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
afterEach(() => vi.restoreAllMocks())

describe('useQuotationPdf (spec M4-04 AC-2, AC-3)', () => {
  it('asks for the PDF once and saves it under the quotation number', async () => {
    const pdf = quotationPdfHandler()
    server.use(pdf.handler)
    const { result } = renderHookWithQuery(() => useQuotationPdf(draftQuotation()))

    await act(() => result.current.mutateAsync())

    expect(pdf.requests).toHaveLength(1)
    expect(new URL(pdf.requests[0]!.url).pathname).toBe(`/api/v1/admin/quotations/${QUOTATION_ID}/pdf`)
    expect(saved).toEqual([{ name: 'QT-2026-0014.pdf', href: 'blob:pdf' }])
  })

  it('fails without saving anything when the server is down', async () => {
    server.use(quotationPdfHandler(() => HttpResponse.json({}, { status: 500 })).handler)
    const { result } = renderHookWithQuery(() => useQuotationPdf(draftQuotation()))

    act(() => result.current.mutate())

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(saved).toEqual([])
  })
})

describe('useCreateShareLink (spec M4-04 AC-4, AC-6)', () => {
  it('makes a link once and puts it on the loaded quotation', async () => {
    const link = shareLinkHandler()
    server.use(link.handler)
    const { result, client } = renderHookWithQuery(() => useCreateShareLink(QUOTATION_ID))
    client.setQueryData(quotationKey(QUOTATION_ID), draftQuotation())

    await act(() => result.current.mutateAsync())

    expect(link.requests).toHaveLength(1)
    expect(client.getQueryData<QuotationDetail>(quotationKey(QUOTATION_ID))?.shareUrl).toBe(NEW_SHARE_URL)
  })
})
