import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'

import { authError, authHandler, bareServerError } from '@/test/handlers/auth'
import { pageUrl } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import SocialButtons from './SocialButtons'

const providerPage = () => HttpResponse.json({ url: pageUrl('/login#provider-page'), redirect: true })

beforeEach(() => window.history.replaceState(null, '', '/login'))

describe('SocialButtons (spec M2-02)', () => {
  it('shows the Continue buttons and the email divider on the login page (AC-1)', () => {
    render(<SocialButtons verb="Continue" next={null} />)

    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue with Facebook' })).toBeInTheDocument()
    expect(screen.getByText('or with your email')).toBeInTheDocument()
    expect(screen.queryByText('M2-02')).not.toBeInTheDocument()
  })

  it('says Sign up on the register page (AC-1)', () => {
    render(<SocialButtons verb="Sign up" next={null} />)

    expect(screen.getByRole('button', { name: 'Sign up with Google' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign up with Facebook' })).toBeInTheDocument()
  })

  it('turns both buttons busy and sends one request (AC-2)', async () => {
    // The answer waits until the busy state was checked, so a slow test run cannot skip past it.
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const start = authHandler('sign-in/social', async () => {
      await gate
      return providerPage()
    })
    server.use(start.handler)
    render(<SocialButtons verb="Continue" next={null} />)

    const google = screen.getByRole('button', { name: 'Continue with Google' })
    await userEvent.click(google)
    await userEvent.click(google)
    await userEvent.click(screen.getByRole('button', { name: 'Continue with Facebook' }))

    expect(google).toHaveAttribute('aria-busy', 'true')
    expect(google).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('button', { name: 'Continue with Facebook' })).toHaveAttribute('aria-disabled', 'true')
    release()
    await waitFor(() => expect(window.location.hash).toBe('#provider-page'))
    expect(start.bodies).toHaveLength(1)
  })

  it.each([
    ['access_denied', 'Google or Facebook sign-in was cancelled. Try again, or sign in with your email.'],
    ['account_not_linked', 'This email already has an account. Sign in with your email and password.'],
    ['email_not_found', 'Facebook did not share your email address. Please sign in with your email instead.'],
    ['state_mismatch', 'That sign-in took too long. Please try again.'],
    ['unable_to_create_user', 'Something went wrong. Please try again.'],
  ])('shows the message for the returned error %s (AC-5)', (code, message) => {
    render(<SocialButtons verb="Continue" next={null} returnError={code} />)

    expect(screen.getByRole('alert')).toHaveTextContent(message)
  })

  it('shows the deactivated message with WhatsApp help (AC-5)', () => {
    render(<SocialButtons verb="Continue" next={null} returnError="ACCOUNT_DEACTIVATED" />)

    expect(screen.getByRole('alert')).toHaveTextContent('This account has been deactivated.')
    expect(screen.getByRole('link', { name: /WhatsApp/ })).toBeInTheDocument()
  })

  it('removes the error from the address and keeps next, so a reload shows no message (AC-5)', () => {
    window.history.replaceState(null, '', '/login?next=%2Ftrips%2Fhunza&error=access_denied')
    render(<SocialButtons verb="Continue" next="/trips/hunza" returnError="access_denied" />)

    expect(window.location.pathname).toBe('/login')
    expect(window.location.search).toBe('?next=%2Ftrips%2Fhunza')
  })

  it('shows too many tries, then the buttons work again (AC-6)', async () => {
    server.use(authHandler('sign-in/social', () => authError(429)).handler)
    render(<SocialButtons verb="Continue" next={null} />)

    await userEvent.click(screen.getByRole('button', { name: 'Continue with Google' }))

    expect(
      await screen.findByText('Too many sign-in attempts. Please wait a few minutes, then try again.'),
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Continue with Google' })).not.toHaveAttribute('aria-disabled')
  })

  it('offers Try again when the server could not be reached (AC-6)', async () => {
    const down = authHandler('sign-in/social', bareServerError)
    server.use(down.handler)
    render(<SocialButtons verb="Continue" next={null} />)

    await userEvent.click(screen.getByRole('button', { name: 'Continue with Facebook' }))
    expect(await screen.findByText('We could not reach the server. Please try again in a minute.')).toBeVisible()

    const up = authHandler('sign-in/social', providerPage)
    server.use(up.handler)
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(up.bodies[0]).toMatchObject({ provider: 'facebook' }))
  })

  it('names the provider that is not set up on the API (Error behavior)', async () => {
    server.use(authHandler('sign-in/social', () => authError(404, 'PROVIDER_NOT_FOUND', 'Provider not found')).handler)
    render(<SocialButtons verb="Continue" next={null} />)

    await userEvent.click(screen.getByRole('button', { name: 'Continue with Google' }))

    expect(
      await screen.findByText('Google sign-in is not available right now. Please sign in with your email.'),
    ).toBeVisible()
  })

  it('replaces a returned error with the new outcome once a button is pressed', async () => {
    server.use(authHandler('sign-in/social', () => authError(429)).handler)
    render(<SocialButtons verb="Continue" next={null} returnError="access_denied" />)

    await userEvent.click(screen.getByRole('button', { name: 'Continue with Google' }))

    expect(await screen.findByText(/Too many sign-in attempts/)).toBeVisible()
    expect(screen.queryByText(/was cancelled/)).not.toBeInTheDocument()
  })
})
