import { act, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { QuotationBody } from '@/lib/quotation-builder'
import { LEAD_ID } from '@/test/handlers/lead-detail'
import { previewOf, previewQuotationHandler } from '@/test/handlers/quotations'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderHookWithQuery } from '@/test/render'

import { PREVIEW_PAUSE_MS, type PreviewRequest, useQuotationPreview } from './use-quotation-preview'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))

const request = (discount: number): PreviewRequest => {
  const body: QuotationBody = {
    leadId: LEAD_ID,
    type: 'hotel',
    discount,
    items: [{ kind: 'hotel', roomTypeId: 'rt-deluxe', rooms: 1, nights: 2 }],
  }
  return { body, indexes: [0] }
}

const pause = () => act(async () => void vi.advanceTimersByTime(PREVIEW_PAUSE_MS))
const discountOf = async (sent: Request) => ((await sent.clone().json()) as QuotationBody).discount

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
afterEach(() => vi.useRealTimers())

describe('useQuotationPreview (spec M4-03 AC-6, AC-7)', () => {
  it('sends one preview after the pause, for the latest change', async () => {
    const preview = previewQuotationHandler()
    server.use(preview.handler)
    let current: PreviewRequest | null = request(1000)
    const { result, rerender } = renderHookWithQuery(() => useQuotationPreview(current))

    current = request(2000)
    rerender()
    current = request(3000)
    rerender()
    expect(result.current.isUpdating).toBe(true)
    await pause()

    await waitFor(() => expect(result.current.answer?.preview.discount).toBe(3000))
    expect(preview.requests).toHaveLength(1)
    expect(await discountOf(preview.requests[0]!)).toBe(3000)
    expect(result.current.answer?.request).toEqual(request(3000))
    expect(result.current.isUpdating).toBe(false)
  })

  it('never lets an older answer replace a newer one', async () => {
    const slow = holdAnswer()
    const preview = previewQuotationHandler(async (sent) => {
      const body = (await sent.json()) as QuotationBody
      if (body.discount === 1000) await slow.held
      return HttpResponse.json(previewOf(body))
    })
    server.use(preview.handler)
    let current: PreviewRequest | null = request(1000)
    const { result, rerender } = renderHookWithQuery(() => useQuotationPreview(current))
    await pause()
    await waitFor(() => expect(preview.requests).toHaveLength(1))

    current = request(2000)
    rerender()
    await pause()
    await waitFor(() => expect(result.current.answer?.preview.discount).toBe(2000))
    slow.release()

    await waitFor(() => expect(preview.requests).toHaveLength(2))
    await act(async () => void vi.advanceTimersByTime(50))
    expect(result.current.answer?.preview.discount).toBe(2000)
  })

  it('sends nothing without a finished service', async () => {
    const preview = previewQuotationHandler()
    server.use(preview.handler)
    const { result } = renderHookWithQuery(() => useQuotationPreview(null))

    await pause()

    expect(preview.requests).toHaveLength(0)
    expect(result.current).toMatchObject({ answer: null, isUpdating: false, failure: null })
  })

  it('keeps the last answer and gives the field errors on a 400', async () => {
    let current: PreviewRequest | null = request(1000)
    server.use(previewQuotationHandler().handler)
    const { result, rerender } = renderHookWithQuery(() => useQuotationPreview(current))
    await pause()
    await waitFor(() => expect(result.current.answer?.preview.discount).toBe(1000))
    server.use(
      previewQuotationHandler(() =>
        apiError(400, 'Validation failed', [
          { field: 'discount', message: 'The discount cannot be more than the subtotal' },
        ]),
      ).handler,
    )

    current = request(900000)
    rerender()
    await pause()

    await waitFor(() => expect(result.current.failure).toBe('invalid'))
    expect(result.current.fieldErrors).toEqual({ discount: 'The discount cannot be more than the subtotal' })
    expect(result.current.answer?.preview.discount).toBe(1000)
  })

  it('reports a failed preview, and asks again on Try again', async () => {
    const preview = previewQuotationHandler(() => HttpResponse.error())
    server.use(preview.handler)
    const { result } = renderHookWithQuery(() => useQuotationPreview(request(1000)))
    await pause()
    await waitFor(() => expect(result.current.failure).toBe('failed'))
    server.use(previewQuotationHandler().handler)

    act(() => result.current.retry())

    await waitFor(() => expect(result.current.answer?.preview.discount).toBe(1000))
    expect(result.current.failure).toBeNull()
  })
})
