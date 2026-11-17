import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { authError, authHandler, bareServerError } from '@/test/handlers/auth'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import ResetPasswordForm from './ResetPasswordForm'

async function save(password = 'NewPassword123!') {
  if (password) await userEvent.type(screen.getByLabelText(/^New password/), password)
  await userEvent.click(screen.getByRole('button', { name: 'Save new password' }))
}

describe('ResetPasswordForm (spec M2-01 AC-7)', () => {
  it('saves the new password with the token and says other devices were signed out', async () => {
    const reset = authHandler('reset-password')
    server.use(reset.handler)
    renderWithQuery(<ResetPasswordForm token="sample-token" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Choose a new password' })).toBeInTheDocument()
    await save()

    const heading = await screen.findByRole('heading', { name: 'Password changed' })
    await waitFor(() => expect(heading).toHaveFocus())
    expect(screen.getByText('For your safety, we signed you out on your other devices.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
    expect(reset.bodies[0]).toEqual({ newPassword: 'NewPassword123!', token: 'sample-token' })
  })

  it('checks the length before any request', async () => {
    const reset = authHandler('reset-password')
    server.use(reset.handler)
    renderWithQuery(<ResetPasswordForm token="sample-token" />)

    await save('short')

    expect(await screen.findByText('Use at least 8 characters')).toBeInTheDocument()
    expect(reset.bodies).toHaveLength(0)
  })

  it('shows the expired card when the API refuses the token', async () => {
    server.use(authHandler('reset-password', () => authError(400, 'INVALID_TOKEN', 'Invalid token')).handler)
    renderWithQuery(<ResetPasswordForm token="used-token" />)

    await save()

    expect(
      await screen.findByRole('heading', { name: 'This link has expired or was already used' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Send me a new link' })).toHaveAttribute('href', '/forgot-password')
  })

  it('shows the expired card at once without a token', () => {
    renderWithQuery(<ResetPasswordForm token={null} />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'This link has expired or was already used' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save new password' })).not.toBeInTheDocument()
  })

  it.each([
    [() => authError(429), 'Too many attempts. Please wait a few minutes, then try again.'],
    [bareServerError, 'We could not reach the server. Please try again in a minute.'],
  ])('keeps the form and shows the problem (%#)', async (answer, text) => {
    server.use(authHandler('reset-password', answer).handler)
    renderWithQuery(<ResetPasswordForm token="sample-token" />)

    await save()

    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save new password' })).toBeInTheDocument()
  })
})
