import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithQuery } from '@/test/render'
import AcceptInvitePage, { metadata } from './page'

describe('/accept-invite page (spec M2-01 AC-1, AC-8)', () => {
  it('exports noindex metadata with a title', () => {
    expect(metadata.title).toBe('Join the Turaco team | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('shows the invalid card without a token', async () => {
    renderWithQuery(await AcceptInvitePage({ searchParams: Promise.resolve({}) }))

    expect(screen.getByRole('heading', { name: 'This invite link is not valid' })).toBeInTheDocument()
  })
})
