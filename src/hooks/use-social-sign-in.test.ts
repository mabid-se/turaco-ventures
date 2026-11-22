import { act, renderHook, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'

import { authError, authHandler, bareServerError } from '@/test/handlers/auth'
import { pageUrl } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { useSocialSignIn } from './use-social-sign-in'

// The provider page, kept on this origin with a hash so jsdom can follow it (it does not load other sites).
const providerPage = () => HttpResponse.json({ url: pageUrl('/login#provider-page'), redirect: true })

beforeEach(() => window.history.replaceState(null, '', '/login'))

describe('useSocialSignIn (spec M2-02 AC-2, AC-3, AC-6)', () => {
  it('starts the sign-in with both return pages keeping a safe next, then opens the provider page', async () => {
    const start = authHandler('sign-in/social', providerPage)
    server.use(start.handler)
    const { result } = renderHook(() => useSocialSignIn('/trips/hunza'))

    await act(() => result.current.start('google'))

    expect(start.bodies).toEqual([
      {
        provider: 'google',
        callbackURL: '/login?next=%2Ftrips%2Fhunza',
        errorCallbackURL: '/login?next=%2Ftrips%2Fhunza',
      },
    ])
    await waitFor(() => expect(window.location.hash).toBe('#provider-page'))
  })

  it('drops an unsafe next from the return pages', async () => {
    const start = authHandler('sign-in/social', providerPage)
    server.use(start.handler)
    const { result } = renderHook(() => useSocialSignIn('//evil.example'))

    await act(() => result.current.start('facebook'))

    expect(start.bodies[0]).toEqual({ provider: 'facebook', callbackURL: '/login', errorCallbackURL: '/login' })
  })

  it('sends one request when pressed twice and stays busy while the browser leaves', async () => {
    const start = authHandler('sign-in/social', providerPage)
    server.use(start.handler)
    const { result } = renderHook(() => useSocialSignIn(null))

    await act(() => Promise.all([result.current.start('google'), result.current.start('facebook')]))

    expect(start.bodies).toHaveLength(1)
    expect(result.current.isBusy).toBe(true)
    expect(result.current.provider).toBe('google')
  })

  it('shows too many tries and lets the person press again', async () => {
    server.use(authHandler('sign-in/social', () => authError(429)).handler)
    const { result } = renderHook(() => useSocialSignIn(null))

    await act(() => result.current.start('google'))

    expect(result.current.failure).toBe('rate-limited')
    expect(result.current.isBusy).toBe(false)
  })

  it('reports a provider the API has not set up', async () => {
    server.use(authHandler('sign-in/social', () => authError(404, 'PROVIDER_NOT_FOUND', 'Provider not found')).handler)
    const { result } = renderHook(() => useSocialSignIn(null))

    await act(() => result.current.start('facebook'))

    expect(result.current.failure).toBe('provider-unavailable')
    expect(result.current.provider).toBe('facebook')
  })

  it('repeats the same provider with Try again after the server could not be reached', async () => {
    const down = authHandler('sign-in/social', bareServerError)
    server.use(down.handler)
    const { result } = renderHook(() => useSocialSignIn(null))

    await act(() => result.current.start('facebook'))
    expect(result.current.failure).toBe('unreachable')

    const up = authHandler('sign-in/social', providerPage)
    server.use(up.handler)
    act(() => result.current.tryAgain())

    await waitFor(() => expect(up.bodies[0]).toMatchObject({ provider: 'facebook' }))
  })
})
