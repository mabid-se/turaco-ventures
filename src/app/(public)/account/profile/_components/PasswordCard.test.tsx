import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { authError, authHandler, bareServerError } from '@/test/handlers/auth'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import PasswordCard from './PasswordCard'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const router = { replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }
beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useRouter).mockReturnValue(router as unknown as ReturnType<typeof useRouter>)
})

type Answer = Parameters<typeof authHandler>[1]

function renderPassword(answer: Answer = () => HttpResponse.json({ token: null, user: {} })) {
  const change = authHandler('change-password', answer)
  server.use(change.handler)
  renderWithQuery(<PasswordCard signInMethods={['email']} />)
  return change
}

const field = (name: string) => screen.getByLabelText(name, { selector: 'input' })
const fill = async (current = 'old-password', next = 'new-password-1', confirm = next) => {
  if (current) await userEvent.type(field('Current password'), current)
  if (next) await userEvent.type(field('New password'), next)
  if (confirm) await userEvent.type(field('Confirm new password'), confirm)
}
const changeButton = () => screen.getByRole('button', { name: 'Change password' })

describe('PasswordCard (spec M2-07)', () => {
  it('sends one request with the sign-out choice, shows "Changing", then clears and says so (AC-8)', async () => {
    const answer = holdAnswer()
    const { bodies } = renderPassword(async () => {
      await answer.held
      return HttpResponse.json({ token: 'new', user: {} })
    })

    expect(screen.getByRole('checkbox', { name: /Sign out of my other devices/ })).toBeChecked()
    await fill()
    await userEvent.dblClick(changeButton())

    expect(await screen.findByRole('button', { name: 'Changing' })).toBeDisabled()
    answer.release()
    expect(await screen.findByText('Password changed')).toBeInTheDocument()
    expect(screen.getByText('Your other devices were signed out.')).toBeInTheDocument()
    expect(bodies).toEqual([
      { currentPassword: 'old-password', newPassword: 'new-password-1', revokeOtherSessions: true },
    ])
    expect(field('Current password')).toHaveValue('')
    expect(field('New password')).toHaveValue('')
    expect(field('Confirm new password')).toHaveValue('')
  })

  it('keeps the other devices signed in when the box is unticked (AC-8)', async () => {
    const { bodies } = renderPassword()

    await userEvent.click(screen.getByRole('checkbox', { name: /Sign out of my other devices/ }))
    await fill()
    await userEvent.click(changeButton())

    expect(await screen.findByText('Password changed')).toBeInTheDocument()
    expect(screen.queryByText('Your other devices were signed out.')).not.toBeInTheDocument()
    expect(bodies[0]).toMatchObject({ revokeOtherSessions: false })
  })

  it('shows the field errors, sends nothing and keeps the typed values (AC-9)', async () => {
    const { bodies } = renderPassword()

    await fill('', 'short', 'other')
    await userEvent.click(changeButton())

    expect(field('Current password')).toHaveAccessibleDescription('Enter your current password')
    expect(field('New password')).toHaveAccessibleDescription(/Use at least 8 characters/)
    expect(field('Confirm new password')).toHaveAccessibleDescription('The two passwords do not match')
    expect(field('New password')).toHaveValue('short')
    expect(bodies).toEqual([])
  })

  it('says the current password is not right, under that field (AC-9)', async () => {
    renderPassword(() => authError(400, 'INVALID_PASSWORD', 'Invalid password'))

    await fill()
    await userEvent.click(changeButton())

    await waitFor(() =>
      expect(field('Current password')).toHaveAccessibleDescription('Your current password is not right'),
    )
    expect(field('New password')).toHaveValue('new-password-1')
    expect(screen.queryByText(/We could not change your password/)).not.toBeInTheDocument()
  })

  it('shows "You sign in with Google" and no form for a Google-only account (AC-10)', () => {
    renderWithQuery(<PasswordCard signInMethods={['google']} />)

    expect(screen.getByText('You sign in with Google')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Your account has no password to change. Keep using "Continue with Google" on the sign-in page.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Change password' })).not.toBeInTheDocument()
  })

  it('shows the failure when the server cannot be reached, and the 429 text (AC-11)', async () => {
    renderPassword(bareServerError)

    await fill()
    await userEvent.click(changeButton())
    expect(
      await screen.findByText('We could not change your password. Check your connection and try again.'),
    ).toBeInTheDocument()

    server.use(authHandler('change-password', () => authError(429)).handler)
    await userEvent.click(changeButton())
    expect(await screen.findByText('Too many attempts. Please wait a few minutes, then try again.')).toBeInTheDocument()
  })

  it('sends a signed-out person to sign in, back to the profile (AC-11)', async () => {
    renderPassword(() => authError(401, 'UNAUTHORIZED'))

    await fill()
    await userEvent.click(changeButton())

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/login?next=%2Faccount%2Fprofile'))
  })
})
