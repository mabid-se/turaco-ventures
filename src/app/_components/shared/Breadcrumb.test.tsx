import Breadcrumb from '@/app/_components/shared/Breadcrumb'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

describe('Breadcrumb (spec M1-02 AC-1, AC-3)', () => {
  it('links the earlier pages and marks the last one as the current page', () => {
    render(<Breadcrumb items={[{ name: 'Home', link: '/' }, { name: 'Contact' }]} />)

    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(within(nav).getByText('Contact')).toHaveAttribute('aria-current', 'page')
    expect(within(nav).queryByRole('link', { name: 'Contact' })).not.toBeInTheDocument()
    expect(within(nav).getAllByRole('listitem')).toHaveLength(2)
  })
})
