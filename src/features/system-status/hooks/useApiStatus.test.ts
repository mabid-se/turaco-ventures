import { act, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { NETWORK_MESSAGE } from '@/lib/api'
import { healthDownHandler, healthNetworkErrorHandler, healthyResponse } from '@/test/handlers/health'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'
import { healthKeys } from './healthKeys'
import { useApiStatus } from './useApiStatus'

describe('useApiStatus', () => {
  it('returns loading then the healthy view-model', async () => {
    const { result, client } = renderHookWithQuery(() => useApiStatus())

    expect(result.current.isLoading).toBe(true)
    expect(result.current.health).toBeNull()

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.health).toEqual({
      status: 'ok',
      database: 'up',
      checkedAt: healthyResponse.timestamp,
    })
    expect(result.current.errorMessage).toBeNull()
    expect(client.getQueryData(healthKeys.all)).toEqual(healthyResponse)
  })

  it('returns the API message and retry on 503', async () => {
    server.use(healthDownHandler)
    const { result } = renderHookWithQuery(() => useApiStatus())

    await waitFor(() => expect(result.current.errorMessage).toBe('Service unavailable'))
    expect(result.current.health).toBeNull()
    expect(result.current.retry).toBeTypeOf('function')
  })

  it('returns the network message on a network error', async () => {
    server.use(healthNetworkErrorHandler)
    const { result } = renderHookWithQuery(() => useApiStatus())

    await waitFor(() => expect(result.current.errorMessage).toBe(NETWORK_MESSAGE))
  })

  it('retry refetches', async () => {
    server.use(healthDownHandler)
    const { result } = renderHookWithQuery(() => useApiStatus())
    await waitFor(() => expect(result.current.errorMessage).toBe('Service unavailable'))

    server.resetHandlers()
    act(() => result.current.retry())

    await waitFor(() => expect(result.current.health?.status).toBe('ok'))
    expect(result.current.errorMessage).toBeNull()
  })
})
