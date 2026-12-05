import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { readRememberedEmail, rememberEmail } from '@/lib/auth'
import { authError, authHandler, bareServerError } from '@/test/handlers/auth'
import { customerUser, salesUser, sessionMeHandler } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import LoginForm from './LoginForm'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()
const refresh = vi.fn()

beforeEach(() => {
  replace.mockReset()
  refresh.mockReset()
  sessionStorage.clear()
  vi.mocked(useRouter).mockReturnValue({ replace, refresh } as unknown as ReturnType<typeof useRouter>)
})

const signedIn = () => HttpResponse.json({ redirect: false, token: 't', user: { id: customerUser.id } })

async function signIn(email = 'amna.siddiqui@example.com', password = 'Password123!') {
  await userEvent.type(screen.getByLabelText(/^Email/), email)
  await userEvent.type(screen.getByLabelText(/^Password/), password)
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

describe('LoginForm (spec M2-01 AC-2, AC-10)', () => {
  it('marks empty fields invalid before any request', async () => {
    const signInRoute = authHandler('sign-in/email', signedIn)
    server.use(signInRoute.handler)
    renderWithQuery(<LoginForm next={null} />)

    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Please check the marked fields.')).toBeInTheDocument()
    expect(screen.getByText('Enter your email, for example name@example.com')).toBeInTheDocument()
    expect(screen.getByText('Enter your password')).toBeInTheDocument()
    expect(screen.getByLabelText(/^Email/)).toHaveAttribute('aria-invalid', 'true')
    expect(signInRoute.bodies).toHaveLength(0)
  })

  it('sends email, password and Keep me signed in, then replaces the sign-in page with next (spec M2-01c AC-7)', async () => {
    const signInRoute = authHandler('sign-in/email', signedIn)
    server.use(signInRoute.handler, sessionMeHandler(() => HttpResponse.json(customerUser)).handler)
    renderWithQuery(<LoginForm next="/trips/hunza" />)

    expect(screen.getByRole('checkbox', { name: 'Keep me signed in' })).toBeChecked()
    await signIn()

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/trips/hunza'))
    expect(signInRoute.bodies[0]).toEqual({
      email: 'amna.siddiqui@example.com',
      password: 'Password123!',
      rememberMe: true,
    })
    expect(refresh).toHaveBeenCalled()
  })

  it('sends staff to /admin and customers home when there is no next (Q3)', async () => {
    server.use(
      authHandler('sign-in/email', signedIn).handler,
      sessionMeHandler(() => HttpResponse.json(salesUser)).handler,
    )
    renderWithQuery(<LoginForm next={null} />)

    await signIn('ayesha@example.com')

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/admin'))
  })

  it('ignores a second press while signing in', async () => {
    // The answer waits until the busy state was checked, so a slow test run cannot skip past it.
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const signInRoute = authHandler('sign-in/email', async () => {
      await gate
      return signedIn()
    })
    server.use(signInRoute.handler, sessionMeHandler(() => HttpResponse.json(customerUser)).handler)
    renderWithQuery(<LoginForm next={null} />)

    await signIn()
    expect(screen.getByRole('button', { name: 'Signing in…' })).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Signing in…' }))
    release()

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/'))
    expect(signInRoute.bodies).toHaveLength(1)
  })

  it('fills in the email remembered in this browser, then forgets it (Q1)', async () => {
    rememberEmail('amna.siddiqui@example.com')
    renderWithQuery(<LoginForm next={null} />)

    await waitFor(() => expect(screen.getByLabelText(/^Email/)).toHaveValue('amna.siddiqui@example.com'))
    expect(readRememberedEmail()).toBeNull()
  })
})

describe('LoginForm problems (spec M2-01 AC-3)', () => {
  it('shows Invalid email or password and clears the password', async () => {
    server.use(authHandler('sign-in/email', () => authError(401, 'INVALID_EMAIL_OR_PASSWORD')).handler)
    renderWithQuery(<LoginForm next={null} />)

    await signIn()

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
    expect(screen.getByLabelText(/^Email/)).toHaveValue('amna.siddiqui@example.com')
    expect(screen.getByLabelText(/^Password/)).toHaveValue('')
    expect(screen.getByLabelText(/^Password/)).toHaveFocus()
    expect(replace).not.toHaveBeenCalled()
  })

  it('offers Send the link again for an unverified email', async () => {
    const resend = authHandler('send-verification-email')
    server.use(authHandler('sign-in/email', () => authError(403, 'EMAIL_NOT_VERIFIED')).handler, resend.handler)
    renderWithQuery(<LoginForm next="/trips" />)

    await signIn()
    expect(await screen.findByText('Please verify your email first')).toBeInTheDocument()
    expect(screen.getByText(/We sent a link to amna.siddiqui@example.com when you signed up/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Send the link again' }))

    expect(await screen.findByText('We sent a new link. It works for one hour.')).toBeInTheDocument()
    expect(resend.bodies[0]).toEqual({ email: 'amna.siddiqui@example.com', callbackURL: '/verify-email?next=%2Ftrips' })
  })

  it.each([
    [
      authError(403, undefined, 'Account is deactivated'),
      'This account has been deactivated. If you think this is a mistake, message us on',
    ],
    [authError(429), 'Too many sign-in attempts. Please wait a few minutes, then try again.'],
    [authError(500, 'FAILED_TO_CREATE_SESSION', 'Failed'), 'Something went wrong. Please try again.'],
  ])('shows the matching message (%#)', async (answer, text) => {
    server.use(authHandler('sign-in/email', () => answer.clone()).handler)
    renderWithQuery(<LoginForm next={null} />)

    await signIn()

    expect(await screen.findByText(text, { exact: false })).toBeInTheDocument()
  })

  it('Try again repeats the request after a bare 500', async () => {
    let calls = 0
    const signInRoute = authHandler('sign-in/email', () => (++calls === 1 ? bareServerError() : signedIn()))
    server.use(signInRoute.handler, sessionMeHandler(() => HttpResponse.json(customerUser)).handler)
    renderWithQuery(<LoginForm next={null} />)

    await signIn()
    expect(await screen.findByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/'))
    expect(signInRoute.bodies).toHaveLength(2)
    expect(signInRoute.bodies[1]).toEqual(signInRoute.bodies[0])
  })
})
