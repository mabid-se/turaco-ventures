import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { renderWithQuery } from '@/test/render'
import VerifyEmailPage, { metadata } from './page'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

describe('/verify-email page (spec M2-01 AC-1, AC-5)', () => {
  it('exports noindex metadata with a title', () => {
    expect(metadata.title).toBe('Verify your email | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('shows the expired card when Better Auth sends an error back', async () => {
    renderWithQuery(await VerifyEmailPage({ searchParams: Promise.resolve({ error: 'TOKEN_EXPIRED' }) }))

    expect(screen.getByRole('heading', { level: 1, name: 'This link has expired' })).toBeInTheDocument()
  })
})
