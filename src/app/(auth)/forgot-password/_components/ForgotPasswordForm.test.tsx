import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { authError, authHandler, bareServerError } from '@/test/handlers/auth'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import ForgotPasswordForm from './ForgotPasswordForm'

const SENT = 'If an account exists for this email, we sent a link to reset your password.'

async function ask(email = 'amna.siddiqui@example.com') {
  if (email) await userEvent.type(screen.getByLabelText(/^Email/), email)
  await userEvent.click(screen.getByRole('button', { name: 'Send reset link' }))
}

describe('ForgotPasswordForm (spec M2-01 AC-7)', () => {
  it('sends the email with the reset page as the way back, then shows the sent text', async () => {
    const reset = authHandler('request-password-reset')
    server.use(reset.handler)
    renderWithQuery(<ForgotPasswordForm />)

    expect(screen.getByRole('heading', { level: 1, name: 'Forgot your password?' })).toBeInTheDocument()
    await ask()

    const heading = await screen.findByRole('heading', { name: 'Check your email' })
    await waitFor(() => expect(heading).toHaveFocus())
    expect(screen.getByText(SENT)).toBeInTheDocument()
    expect(reset.bodies[0]).toEqual({ email: 'amna.siddiqui@example.com', redirectTo: '/reset-password' })
  })

  it('shows the same sent text when the API refuses for another reason', async () => {
    server.use(authHandler('request-password-reset', () => authError(400, 'USER_NOT_FOUND')).handler)
    renderWithQuery(<ForgotPasswordForm />)

    await ask()

    expect(await screen.findByText(SENT)).toBeInTheDocument()
  })

  it('checks the email before any request', async () => {
    const reset = authHandler('request-password-reset')
    server.use(reset.handler)
    renderWithQuery(<ForgotPasswordForm />)

    await ask('')

    expect(await screen.findByText('Enter a valid email, for example name@example.com')).toBeInTheDocument()
    expect(reset.bodies).toHaveLength(0)
  })

  it.each([
    [() => authError(429), 'Too many requests. Please wait a few minutes, then try again.'],
    [bareServerError, 'We could not reach the server. Please try again in a minute.'],
  ])('keeps the form and shows the problem (%#)', async (answer, text) => {
    server.use(authHandler('request-password-reset', answer).handler)
    renderWithQuery(<ForgotPasswordForm />)

    await ask()

    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(screen.queryByText(SENT)).not.toBeInTheDocument()
  })
})
