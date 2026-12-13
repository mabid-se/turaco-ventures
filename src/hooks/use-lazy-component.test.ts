import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { startErrorReporting } from '@/test/sentry'
import { useLazyComponent } from './use-lazy-component'

const Form = () => null
const loaded = () => Promise.resolve({ default: Form })

describe('useLazyComponent (spec M7-02 AC-6, AC-7)', () => {
  let reporting: ReturnType<typeof startErrorReporting> | undefined

  afterEach(async () => {
    await reporting?.stop()
    reporting = undefined
  })

  it('loads nothing until it is wanted', () => {
    const load = vi.fn(loaded)
    const { result } = renderHook(() => useLazyComponent(load, false))
    expect(load).not.toHaveBeenCalled()
    expect(result.current).toMatchObject({ Component: null, failed: false })
  })

  it('loads once when wanted, then gives the component', async () => {
    const load = vi.fn(loaded)
    const { result, rerender } = renderHook(({ wanted }) => useLazyComponent(load, wanted), {
      initialProps: { wanted: true },
    })
    expect(result.current.Component).toBeNull()
    await waitFor(() => expect(result.current.Component).toBe(Form))
    rerender({ wanted: false })
    rerender({ wanted: true })
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('says it failed when the code cannot load, and loads again on retry', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('ChunkLoadError')).mockImplementation(loaded)
    const { result } = renderHook(() => useLazyComponent(load, true))
    await waitFor(() => expect(result.current.failed).toBe(true))

    act(() => result.current.retry())
    expect(result.current.failed).toBe(false)
    await waitFor(() => expect(result.current.Component).toBe(Form))
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('reports a failed load once (spec M7-03 AC-2)', async () => {
    reporting = startErrorReporting()
    const load = () => Promise.reject(new Error('Failed to load the quote form'))
    const { result } = renderHook(() => useLazyComponent(load, true))
    await waitFor(() => expect(result.current.failed).toBe(true))

    const events = await reporting.sentEvents()
    expect(events.map((event) => event.exception?.values?.[0]?.value)).toEqual(['Failed to load the quote form'])
  })
})
