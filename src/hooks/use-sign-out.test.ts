import { act } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { authHandler, bareServerError } from '@/test/handlers/auth'
import { customerUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'
import { ME_QUERY_KEY } from './use-me'
import { useSignOut } from './use-sign-out'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const refresh = vi.fn()
const replace = vi.fn()

beforeEach(() => {
  refresh.mockReset()
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ refresh, replace } as unknown as ReturnType<typeof useRouter>)
})

describe('useSignOut (spec M2-01 AC-9)', () => {
  it('clears the signed-in user and refreshes the page in place', async () => {
    server.use(authHandler('sign-out', () => Response.json({ success: true })).handler)
    const { result, client } = renderHookWithQuery(() => useSignOut())
    client.setQueryData(ME_QUERY_KEY, customerUser)

    await act(() => result.current.signOut())

    expect(client.getQueryData(ME_QUERY_KEY)).toBeNull()
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it('keeps the user when the API does not sign them out', async () => {
    server.use(authHandler('sign-out', bareServerError).handler)
    const { result, client } = renderHookWithQuery(() => useSignOut())
    client.setQueryData(ME_QUERY_KEY, customerUser)

    await act(() => result.current.signOut())

    expect(client.getQueryData(ME_QUERY_KEY)).toEqual(customerUser)
    expect(refresh).not.toHaveBeenCalled()
  })

  it('opens the given page instead of refreshing, as the admin menus do (spec M2-03 AC-5)', async () => {
    server.use(authHandler('sign-out', () => Response.json({ success: true })).handler)
    const { result } = renderHookWithQuery(() => useSignOut())

    await act(() => result.current.signOut('/login'))

    expect(replace).toHaveBeenCalledWith('/login')
    expect(refresh).not.toHaveBeenCalled()
  })
})
