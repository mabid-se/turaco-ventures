import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { rememberEmail } from '@/lib/auth'
import { authHandler, bareServerError } from '@/test/handlers/auth'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import VerifyEmail from './VerifyEmail'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const push = vi.fn()

beforeEach(() => {
  push.mockReset()
  sessionStorage.clear()
  vi.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>)
})

afterEach(() => vi.useRealTimers())

describe('VerifyEmail, link worked (spec M2-01 AC-5, AC-6)', () => {
  it('says the email is verified and opens login after 5 seconds', () => {
    vi.useFakeTimers()
    renderWithQuery(<VerifyEmail error={null} next="/trips" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Your email is verified' })).toBeInTheDocument()
    expect(screen.getByText('Thank you. Sign in with your email and password.')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Taking you to sign in in 5 seconds')
    expect(screen.getByRole('link', { name: 'Sign in now' })).toHaveAttribute('href', '/login?next=%2Ftrips')

    act(() => vi.advanceTimersByTime(5000))

    expect(push).toHaveBeenCalledWith('/login?next=%2Ftrips')
  })

  it('names the email this browser remembers from sign-up (Q1)', () => {
    rememberEmail('amna.siddiqui@example.com')
    renderWithQuery(<VerifyEmail error={null} next={null} />)

    expect(screen.getByText('Thank you. Sign in with amna.siddiqui@example.com and your password.')).toBeInTheDocument()
  })

  it('stops the countdown for good with Stay on this page', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderWithQuery(<VerifyEmail error={null} next={null} />)

    await user.click(screen.getByRole('button', { name: 'Stay on this page' }))
    act(() => vi.advanceTimersByTime(10_000))

    expect(screen.getByRole('status')).toHaveTextContent('Countdown stopped. Sign in when you are ready.')
    expect(screen.queryByRole('button', { name: 'Stay on this page' })).not.toBeInTheDocument()
    expect(push).not.toHaveBeenCalled()
  })
})

describe('VerifyEmail, link failed (spec M2-01 AC-5)', () => {
  it.each(['TOKEN_EXPIRED', 'INVALID_TOKEN', 'USER_NOT_FOUND'])(
    'offers a new link for %s and never moves on',
    (code) => {
      vi.useFakeTimers()
      renderWithQuery(<VerifyEmail error={code} next={null} />)

      expect(screen.getByRole('heading', { level: 1, name: 'This link has expired' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Send a new link' })).toBeInTheDocument()
      act(() => vi.advanceTimersByTime(10_000))
      expect(push).not.toHaveBeenCalled()
    },
  )

  it('sends a new link and says where it went', async () => {
    const resend = authHandler('send-verification-email')
    server.use(resend.handler)
    renderWithQuery(<VerifyEmail error="TOKEN_EXPIRED" next="/trips" />)

    await userEvent.type(screen.getByLabelText(/^Email/), 'amna.siddiqui@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Send a new link' }))

    expect(await screen.findByRole('heading', { name: 'Check your email' })).toBeInTheDocument()
    expect(screen.getByText(/We sent a new link to/)).toHaveTextContent('amna.siddiqui@example.com')
    expect(resend.bodies[0]).toEqual({ email: 'amna.siddiqui@example.com', callbackURL: '/verify-email?next=%2Ftrips' })
  })

  it('checks the email and shows when the server cannot be reached', async () => {
    server.use(authHandler('send-verification-email', bareServerError).handler)
    renderWithQuery(<VerifyEmail error="TOKEN_EXPIRED" next={null} />)

    await userEvent.click(screen.getByRole('button', { name: 'Send a new link' }))
    expect(await screen.findByText('Enter a valid email, for example name@example.com')).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText(/^Email/), 'amna.siddiqui@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Send a new link' }))

    expect(await screen.findByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
  })
})
