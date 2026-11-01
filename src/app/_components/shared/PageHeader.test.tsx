import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PageHeader } from './PageHeader'

describe('PageHeader', () => {
  it('renders one h1 with eyebrow, description and actions', () => {
    render(
      <PageHeader
        eyebrow="Content"
        title="Hotels"
        description="Hotels shown on the website and used in quotations."
        actions={<button type="button">Add hotel</button>}
      />,
    )

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Hotels' })).toBeInTheDocument()
    expect(screen.getByText('Content')).toBeInTheDocument()
    expect(screen.getByText('Hotels shown on the website and used in quotations.')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Page actions' })).toContainElement(
      screen.getByRole('button', { name: 'Add hotel' }),
    )
  })

  it('leaves out the optional parts', () => {
    render(<PageHeader title="Leads" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Leads' })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Page actions' })).not.toBeInTheDocument()
  })
})
