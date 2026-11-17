import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithQuery } from '@/test/render'
import RegisterPage, { metadata } from './page'

describe('/register page (spec M2-01 AC-1, AC-4)', () => {
  it('exports noindex metadata with a title', () => {
    expect(metadata.title).toBe('Create your account | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('keeps a safe next on the sign-in link', async () => {
    renderWithQuery(await RegisterPage({ searchParams: Promise.resolve({ next: '/trips' }) }))

    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login?next=%2Ftrips')
  })
})
