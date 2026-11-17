import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { renderWithQuery } from '@/test/render'
import LoginPage, { metadata } from './page'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }))

describe('/login page (spec M2-01 AC-1, AC-2)', () => {
  it('exports noindex metadata with a title', () => {
    expect(metadata.title).toBe('Sign in | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('passes a safe next on to the register link', async () => {
    renderWithQuery(await LoginPage({ searchParams: Promise.resolve({ next: '/admin/leads' }) }))

    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/register?next=%2Fadmin%2Fleads',
    )
  })
})
