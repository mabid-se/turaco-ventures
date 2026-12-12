import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import AdminNotFound from './not-found'

describe('admin 404 (spec M7-04 AC-3)', () => {
  it('says the page is missing and goes back to the dashboard', () => {
    render(<AdminNotFound />)

    expect(screen.getByText('Error 404')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'We could not find this page' })).toBeInTheDocument()
    expect(
      screen.getByText('The link may be old, or the item was archived. Use the menu to find what you need.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute('href', '/admin')
  })
})
