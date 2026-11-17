import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'

import { readRememberedEmail } from '@/lib/auth'
import { authError, authHandler, bareServerError } from '@/test/handlers/auth'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import RegisterForm from './RegisterForm'

beforeEach(() => sessionStorage.clear())

const created = () => HttpResponse.json({ token: null, user: { id: 'u1', email: 'amna.siddiqui@example.com' } })

async function register(name = 'Amna Siddiqui', email = 'amna.siddiqui@example.com', password = 'Password123!') {
  if (name) await userEvent.type(screen.getByLabelText(/^Your name/), name)
  if (email) await userEvent.type(screen.getByLabelText(/^Email/), email)
  if (password) await userEvent.type(screen.getByLabelText(/^Password/), password)
  await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
}

describe('RegisterForm (spec M2-01 AC-4)', () => {
  it('asks for name, email and password only, with the terms line', () => {
    renderWithQuery(<RegisterForm next={null} />)

    expect(screen.getByRole('heading', { level: 1, name: 'Create your account' })).toBeInTheDocument()
    expect(screen.getAllByRole('textbox')).toHaveLength(2)
    expect(screen.queryByLabelText(/phone/i)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'terms' })).toHaveAttribute('href', '/terms')
    expect(screen.getByRole('link', { name: 'privacy policy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
  })

  it('checks the fields before any request', async () => {
    const signUp = authHandler('sign-up/email', created)
    server.use(signUp.handler)
    renderWithQuery(<RegisterForm next={null} />)

    await register('', 'not-an-email', 'short')

    expect(await screen.findByText('Please check the marked fields.')).toBeInTheDocument()
    expect(screen.getByText('Enter your name')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email, for example name@example.com')).toBeInTheDocument()
    expect(screen.getByText('Use at least 8 characters')).toBeInTheDocument()
    expect(signUp.bodies).toHaveLength(0)
  })

  it('creates the account and shows Check your email in place of the form', async () => {
    const signUp = authHandler('sign-up/email', created)
    server.use(signUp.handler)
    renderWithQuery(<RegisterForm next="/trips" />)

    await register()

    const heading = await screen.findByRole('heading', { name: 'Check your email' })
    await waitFor(() => expect(heading).toHaveFocus())
    expect(signUp.bodies[0]).toEqual({
      name: 'Amna Siddiqui',
      email: 'amna.siddiqui@example.com',
      password: 'Password123!',
      callbackURL: '/verify-email?next=%2Ftrips',
    })
    expect(screen.getByText('amna.siddiqui@example.com')).toBeInTheDocument()
    expect(screen.getByText('The link works for one hour.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Create account' })).not.toBeInTheDocument()
    expect(readRememberedEmail()).toBe('amna.siddiqui@example.com')
  })

  it('offers sign-in and a password reset for an existing account (Q5)', async () => {
    server.use(authHandler('sign-up/email', created).handler)
    renderWithQuery(<RegisterForm next={null} />)

    await register()

    await screen.findByRole('heading', { name: 'Check your email' })
    expect(screen.getByText(/Already have an account\?/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'reset your password' })).toHaveAttribute('href', '/forgot-password')
    expect(screen.getAllByRole('link', { name: /^Sign in$/i })[0]).toHaveAttribute('href', '/login')
  })

  it('sends the link again from Check your email', async () => {
    const resend = authHandler('send-verification-email')
    server.use(authHandler('sign-up/email', created).handler, resend.handler)
    renderWithQuery(<RegisterForm next={null} />)

    await register()
    await userEvent.click(await screen.findByRole('button', { name: 'Send the link again' }))

    expect(await screen.findByText('We sent a new link. It works for one hour.')).toBeInTheDocument()
    expect(resend.bodies[0]).toEqual({ email: 'amna.siddiqui@example.com', callbackURL: '/verify-email' })
  })

  it.each([
    [() => authError(422, 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL'), 'An account with this email already exists.'],
    [() => authError(429), 'Too many attempts. Please wait a few minutes, then try again.'],
    [bareServerError, 'We could not reach the server. Please try again in a minute.'],
  ])('shows the matching problem (%#)', async (answer, text) => {
    server.use(authHandler('sign-up/email', answer).handler)
    renderWithQuery(<RegisterForm next={null} />)

    await register()

    expect(await screen.findByText(text, { exact: false })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create account' })).toBeInTheDocument()
  })
})
