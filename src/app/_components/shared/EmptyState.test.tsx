import { render, screen } from '@testing-library/react'
import { Hotel } from 'lucide-react'
import Link from 'next/link'
import { describe, expect, it } from 'vitest'

import EmptyState from './EmptyState'

describe('EmptyState', () => {
  it('shows title, sentence and a single action', () => {
    render(
      <EmptyState
        icon={<Hotel />}
        title="No hotels yet"
        description="Add the first hotel to show it on the website."
        action={<Link href="/admin/hotels/new">Add hotel</Link>}
      />,
    )

    expect(screen.getByRole('heading', { name: 'No hotels yet' })).toBeInTheDocument()
    expect(screen.getByText('Add the first hotel to show it on the website.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Add hotel' })).toHaveAttribute('href', '/admin/hotels/new')
  })

  it('works without an action', () => {
    render(<EmptyState title="No leads" description="New website leads appear here." />)

    expect(screen.getByRole('heading', { name: 'No leads' })).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
