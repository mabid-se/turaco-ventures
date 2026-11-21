import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { readRememberedEmail } from '@/lib/auth'
import { authHandler, bareServerError } from '@/test/handlers/auth'
import { acceptHandler, apiError, inviteHandler, pendingInvite } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import AcceptInvite from './AcceptInvite'

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))

beforeEach(() => sessionStorage.clear())

async function join(name = 'Bilal Ahmed', password = 'Password123!') {
  await screen.findByRole('heading', { level: 1, name: 'Join the Turaco team' })
  if (name) await userEvent.type(screen.getByLabelText(/^Your name/), name)
  if (password) await userEvent.type(screen.getByLabelText(/^Password/), password)
  await userEvent.click(screen.getByRole('button', { name: 'Create my account' }))
}

describe('AcceptInvite (spec M2-01 AC-8)', () => {
  it('checks the invite, then shows the email, role and expiry date', async () => {
    const invite = inviteHandler()
    server.use(invite.handler)
    renderWithQuery(<AcceptInvite token="sample-token" />)

    expect(screen.getByRole('heading', { name: 'Checking your invite…' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 1, name: 'Join the Turaco team' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue('bilal.ahmed@example.com')
    expect(screen.getByLabelText('Email')).toHaveAttribute('readonly')
    expect(screen.getByText('Sales')).toBeInTheDocument()
    expect(screen.getByText('This invite expires on November 23rd, 2026.')).toBeInTheDocument()
    expect(invite.requests[0]?.url).toBe(`${window.location.origin}/api/v1/public/staff-invites/sample-token`)
  })

  it('creates the account once and shows Your account is ready', async () => {
    const accept = acceptHandler()
    server.use(inviteHandler().handler, accept.handler)
    renderWithQuery(<AcceptInvite token="sample-token" />)

    await join()

    const heading = await screen.findByRole('heading', { name: 'Your account is ready' })
    await waitFor(() => expect(heading).toHaveFocus())
    expect(
      screen.getByText('Sign in with bilal.ahmed@example.com and the password you just chose.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
    expect(accept.bodies).toEqual([{ name: 'Bilal Ahmed', password: 'Password123!' }])
    expect(readRememberedEmail()).toBe('bilal.ahmed@example.com')
  })

  it('checks name and password before any request', async () => {
    const accept = acceptHandler()
    server.use(inviteHandler().handler, accept.handler)
    renderWithQuery(<AcceptInvite token="sample-token" />)

    await join('', 'short')

    expect(await screen.findByText('Enter your name')).toBeInTheDocument()
    expect(screen.getByText('Use 8 to 128 characters')).toBeInTheDocument()
    expect(accept.bodies).toHaveLength(0)
  })

  it("puts the API's field errors under name and password", async () => {
    const answer = () =>
      apiError(400, 'Validation failed', [
        { field: 'name', message: 'Name is too long' },
        { field: 'password', message: 'Password is too weak' },
      ])
    server.use(inviteHandler().handler, acceptHandler(answer).handler)
    renderWithQuery(<AcceptInvite token="sample-token" />)

    await join()

    expect(await screen.findByText('Name is too long')).toBeInTheDocument()
    expect(screen.getByText('Password is too weak')).toBeInTheDocument()
    expect(screen.queryByText('Something went wrong. Please try again.')).not.toBeInTheDocument()
  })

  it('shows the too many message when accepting is refused', async () => {
    server.use(inviteHandler().handler, acceptHandler(() => apiError(429, 'Too many requests')).handler)
    renderWithQuery(<AcceptInvite token="sample-token" />)

    await join()

    expect(await screen.findByText('Too many attempts. Please wait an hour, then try again.')).toBeInTheDocument()
  })
})

describe('AcceptInvite cards (spec M2-01 AC-8)', () => {
  it('shows the expired card for an expired invite', async () => {
    server.use(inviteHandler(() => HttpResponse.json({ ...pendingInvite, expired: true })).handler)
    renderWithQuery(<AcceptInvite token="sample-token" />)

    expect(await screen.findByRole('heading', { name: 'This invite has expired' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'The invite for bilal.ahmed@example.com ended on November 23rd, 2026. Ask the Turaco admin for a new invite.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to the website' })).toHaveAttribute('href', '/')
  })

  it('shows the invalid card for an unknown link', async () => {
    server.use(inviteHandler(() => apiError(404, 'This invite link is not valid')).handler)
    renderWithQuery(<AcceptInvite token="sample-token" />)

    expect(await screen.findByRole('heading', { name: 'This invite link is not valid' })).toBeInTheDocument()
  })

  it('shows the invalid card without a token and calls nothing', () => {
    const invite = inviteHandler()
    server.use(invite.handler)
    renderWithQuery(<AcceptInvite token={null} />)

    expect(screen.getByRole('heading', { name: 'This invite link is not valid' })).toBeInTheDocument()
    expect(invite.requests).toHaveLength(0)
  })

  it('shows the too many card when checking is refused', async () => {
    server.use(inviteHandler(() => apiError(429, 'Too many requests')).handler)
    renderWithQuery(<AcceptInvite token="sample-token" />)

    expect(await screen.findByText('Too many attempts. Please wait an hour, then try again.')).toBeInTheDocument()
  })

  it('offers Try again when the server cannot be reached, and it checks again', async () => {
    let calls = 0
    server.use(
      inviteHandler(() => (++calls === 1 ? new HttpResponse(null, { status: 500 }) : HttpResponse.json(pendingInvite)))
        .handler,
    )
    renderWithQuery(<AcceptInvite token="sample-token" />)

    expect(await screen.findByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Join the Turaco team' })).toBeInTheDocument()
  })
})

describe('AcceptInvite while signed in (spec M2-01c AC-5, AC-6, Q1)', () => {
  const ali = { name: 'Ali', email: 'ali@example.com', landing: '/admin' }

  it('asks the person to sign out first, and checks no invite yet', () => {
    const invite = inviteHandler()
    server.use(invite.handler)
    renderWithQuery(<AcceptInvite token="sample-token" signedIn={ali} />)

    expect(screen.getByRole('heading', { level: 1, name: 'Join the Turaco team' })).toBeInTheDocument()
    expect(
      screen.getByText('You are signed in as Ali (ali@example.com). Sign out to accept this invite.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue as Ali' })).toHaveAttribute('href', '/admin')
    expect(screen.queryByRole('button', { name: 'Create my account' })).not.toBeInTheDocument()
    expect(invite.requests).toHaveLength(0)
  })

  it('signs out, then shows the invite with its form', async () => {
    const signOut = authHandler('sign-out', () => Response.json({ success: true }))
    server.use(signOut.handler, inviteHandler().handler)
    renderWithQuery(<AcceptInvite token="sample-token" signedIn={ali} />)

    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(await screen.findByLabelText('Email')).toHaveValue('bilal.ahmed@example.com')
    expect(screen.getByRole('button', { name: 'Create my account' })).toBeInTheDocument()
    expect(signOut.bodies).toHaveLength(1)
  })

  it('keeps the card and says so when signing out fails', async () => {
    server.use(authHandler('sign-out', bareServerError).handler)
    renderWithQuery(
      <>
        <AcceptInvite token="sample-token" signedIn={ali} />
        <Toaster />
      </>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(await screen.findByText('We could not sign you out. Please try again.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument()
  })
})
