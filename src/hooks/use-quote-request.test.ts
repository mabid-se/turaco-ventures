import { act, waitFor } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it, onTestFinished, vi } from 'vitest'

import type { components } from '@/lib/api/generated/schema'
import {
  quoteCreatedHandler,
  quoteDuplicateHandler,
  quoteFieldErrorsHandler,
  quoteNetworkErrorHandler,
  quoteRequestBody as BODY,
  quoteRateLimitedHandler,
  quoteRequestsUrl,
  quoteServerErrorHandler,
} from '@/test/handlers/listings'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'

import { useQuoteRequest } from './use-quote-request'

type QuoteRequest = components['schemas']['CreateQuoteRequestDto']

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

describe('useQuoteRequest (spec M1-05 AC-9, AC-10; reused by M1-06)', () => {
  it('sends the body with a submission key and reports sent', async () => {
    const bodies: QuoteRequest[] = []
    server.use(quoteCreatedHandler((body) => bodies.push(body)))
    const { result } = renderHookWithQuery(() => useQuoteRequest())

    let outcome: Awaited<ReturnType<typeof result.current.send>> = null
    await act(async () => {
      outcome = await result.current.send(BODY)
    })

    expect(outcome).toEqual({ kind: 'sent', addOnNote: null })
    expect(bodies).toHaveLength(1)
    expect(bodies[0]).toEqual({ ...BODY, submissionKey: expect.stringMatching(UUID) })
  })

  it('keeps the submission key for every retry of one fill and makes a new one for the next fill', async () => {
    const keys: string[] = []
    server.use(
      http.post(quoteRequestsUrl, async ({ request }) => {
        keys.push(((await request.json()) as QuoteRequest).submissionKey)
        return HttpResponse.error()
      }),
    )
    const { result } = renderHookWithQuery(() => useQuoteRequest())

    await act(async () => {
      await result.current.send(BODY)
      await result.current.send(BODY)
    })
    act(() => result.current.startNewFill())
    await act(async () => {
      await result.current.send(BODY)
    })

    expect(keys).toHaveLength(3)
    expect(keys[1]).toBe(keys[0])
    expect(keys[2]).not.toBe(keys[0])
  })

  it('sends once while a send is in flight', async () => {
    const onBody = vi.fn()
    server.use(
      http.post(quoteRequestsUrl, async ({ request }) => {
        onBody(await request.json())
        await delay(50)
        return HttpResponse.json({ data: { leadId: 'lead', requestType: 'transport' } }, { status: 201 })
      }),
    )
    const { result } = renderHookWithQuery(() => useQuoteRequest())

    let second: Awaited<ReturnType<typeof result.current.send>> = { kind: 'failed' }
    await act(async () => {
      const first = result.current.send(BODY)
      second = await result.current.send(BODY)
      await first
    })

    expect(second).toBeNull()
    expect(onBody).toHaveBeenCalledTimes(1)
  })

  it('reports busy while sending', async () => {
    // The answer waits until the busy state was checked, so a slow test run cannot skip past it.
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    server.use(
      http.post(quoteRequestsUrl, async () => {
        await gate
        return HttpResponse.json({ data: { leadId: 'lead', requestType: 'transport' } }, { status: 201 })
      }),
    )
    const { result } = renderHookWithQuery(() => useQuoteRequest())

    let pending: Promise<unknown> = Promise.resolve()
    act(() => {
      pending = result.current.send(BODY)
    })
    await waitFor(() => expect(result.current.isSending).toBe(true))
    release()
    await act(async () => {
      await pending
    })
    await waitFor(() => expect(result.current.isSending).toBe(false))
  })

  it.each([
    ['409', quoteDuplicateHandler, { kind: 'duplicate' }],
    ['429', quoteRateLimitedHandler, { kind: 'rate-limited' }],
    ['500', quoteServerErrorHandler, { kind: 'failed' }],
    ['a network error', quoteNetworkErrorHandler, { kind: 'failed' }],
    ['400 without field errors', quoteFieldErrorsHandler([]), { kind: 'failed' }],
  ])('maps %s to its outcome', async (_name, handler, expected) => {
    server.use(handler)
    const { result } = renderHookWithQuery(() => useQuoteRequest())

    let outcome: Awaited<ReturnType<typeof result.current.send>> = null
    await act(async () => {
      outcome = await result.current.send(BODY)
    })

    expect(outcome).toEqual(expected)
  })

  it('prints nothing in the console when sending fails (spec M9-08 AC-9)', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    const print = vi.spyOn(console, 'error')
    onTestFinished(() => {
      vi.unstubAllEnvs()
      print.mockRestore()
    })
    server.use(quoteServerErrorHandler)
    const { result } = renderHookWithQuery(() => useQuoteRequest())

    await act(async () => {
      await result.current.send(BODY)
    })

    expect(print).not.toHaveBeenCalled()
  })

  it('hands a 400 with field errors back by API field name', async () => {
    server.use(
      quoteFieldErrorsHandler([
        { field: 'travelStartDate', message: 'Pick-up date is required' },
        { field: 'vehicles.0.vehicles', message: 'At least one vehicle is required' },
      ]),
    )
    const { result } = renderHookWithQuery(() => useQuoteRequest())

    let outcome: Awaited<ReturnType<typeof result.current.send>> = null
    await act(async () => {
      outcome = await result.current.send(BODY)
    })

    expect(outcome).toEqual({
      kind: 'invalid',
      fieldErrors: {
        travelStartDate: 'Pick-up date is required',
        'vehicles.0.vehicles': 'At least one vehicle is required',
      },
    })
  })
})
