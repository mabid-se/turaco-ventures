import { Toaster } from '@/app/_components/ui/sonner'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { authHandler, bareServerError } from '@/test/handlers/auth'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import CustomerForbidden from './CustomerForbidden'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()

beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace, refresh: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

const show = () =>
  renderWithQuery(
    <>
      <CustomerForbidden email="amna.siddiqui@example.com" />
      <Toaster />
    </>,
  )

describe('CustomerForbidden (spec M2-03 UI states)', () => {
  it('signs out, then opens /login, for "Sign in with another account"', async () => {
    const signOut = authHandler('sign-out', () => Response.json({ success: true }))
    server.use(signOut.handler)
    show()

    await userEvent.click(screen.getByRole('button', { name: 'Sign in with another account' }))

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login'))
    expect(signOut.bodies).toHaveLength(1)
  })

  it('stays and says so when the sign-out fails', async () => {
    server.use(authHandler('sign-out', bareServerError).handler)
    show()

    await userEvent.click(screen.getByRole('button', { name: 'Sign in with another account' }))

    expect(await screen.findByText('We could not sign you out. Please try again.')).toBeInTheDocument()
    expect(replace).not.toHaveBeenCalled()
  })
})
