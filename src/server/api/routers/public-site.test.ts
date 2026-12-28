// @vitest-environment node
import { HttpResponse } from 'msw'
import { revalidatePath } from 'next/cache'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { appRouter } from '@/server/api/root'
import { customerUser, meHandler, meUnauthorized, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'

// Next's cache only exists inside a running Next server.
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

const SESSION = 'better-auth.session_token=abc.signed'

const refreshAs = (answer: () => Response, cookie = SESSION) => {
  server.use(meHandler(answer).handler)
  return appRouter.createCaller({ headers: new Headers({ cookie }) }).publicSite.refresh()
}

beforeEach(() => vi.mocked(revalidatePath).mockClear())

describe('refresh the public website (spec M9-05 AC-9)', () => {
  it.each(['super_admin', 'admin', 'operations', 'sales'] as const)('marks every page as old for %s', async (role) => {
    await expect(refreshAs(() => HttpResponse.json(staffUser(role)))).resolves.toEqual({ status: 'done' })

    expect(revalidatePath).toHaveBeenCalledExactlyOnceWith('/', 'layout')
  })

  it.each([
    ['accounts', staffUser('accounts')],
    ['a customer', customerUser],
  ])('refuses %s', async (_name, user) => {
    await expect(refreshAs(() => HttpResponse.json(user))).rejects.toMatchObject({ code: 'FORBIDDEN' })

    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it('refuses a visitor who is not signed in, or whose session ended', async () => {
    await expect(refreshAs(meUnauthorized, 'theme=dark')).rejects.toMatchObject({ code: 'UNAUTHORIZED' })
    await expect(refreshAs(meUnauthorized)).rejects.toMatchObject({ code: 'UNAUTHORIZED' })

    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it('fails without refreshing when the API cannot say who is asking', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    await expect(refreshAs(() => HttpResponse.error())).rejects.toMatchObject({ code: 'INTERNAL_SERVER_ERROR' })

    expect(revalidatePath).not.toHaveBeenCalled()
  })
})
