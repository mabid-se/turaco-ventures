import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithQuery } from '@/test/render'
import ForgotPasswordPage, { metadata as forgotMetadata } from '../forgot-password/page'
import ResetPasswordPage, { metadata } from './page'

describe('/forgot-password and /reset-password pages (spec M2-01 AC-1, AC-7)', () => {
  it('export noindex metadata with a title', () => {
    expect(forgotMetadata.title).toBe('Forgot your password? | Turaco Ventures')
    expect(metadata.title).toBe('Choose a new password | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
    expect(forgotMetadata.robots).toEqual({ index: false, follow: false })
  })

  it('shows the form for a token', async () => {
    renderWithQuery(await ResetPasswordPage({ searchParams: Promise.resolve({ token: 'sample-token' }) }))

    expect(screen.getByRole('button', { name: 'Save new password' })).toBeInTheDocument()
  })

  it('shows the expired card when Better Auth sends error=INVALID_TOKEN', async () => {
    renderWithQuery(await ResetPasswordPage({ searchParams: Promise.resolve({ error: 'INVALID_TOKEN' }) }))

    expect(screen.getByRole('heading', { name: 'This link has expired or was already used' })).toBeInTheDocument()
  })

  it('renders the forgot form', async () => {
    renderWithQuery(<ForgotPasswordPage />)

    expect(screen.getByRole('button', { name: 'Send reset link' })).toBeInTheDocument()
  })
})
