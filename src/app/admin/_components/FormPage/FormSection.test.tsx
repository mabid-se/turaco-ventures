import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import FormSection from './FormSection'

const section = (onEdit?: () => void) =>
  render(
    <FormSection
      id="panel-details"
      title="Details"
      line="How we reach this vendor."
      summary="Hotel · Skardu"
      onEdit={onEdit}
    >
      <p>Read view</p>
    </FormSection>,
  )

describe('FormSection (spec M3-02 AC-9, layout B and interim layout 2)', () => {
  it('is a region named by its title, with its line, read view and Edit', async () => {
    const onEdit = vi.fn()
    section(onEdit)

    const region = screen.getByRole('region', { name: 'Details' })
    expect(region).toHaveTextContent('How we reach this vendor.')
    expect(region).toHaveTextContent('Read view')
    await userEvent.click(within(region).getByRole('button', { name: 'Edit details' }))
    expect(onEdit).toHaveBeenCalledOnce()
  })

  it('has no Edit for a role that only reads', () => {
    section()

    expect(screen.queryByRole('button', { name: 'Edit details' })).not.toBeInTheDocument()
  })

  it('opens full screen from its line, with Back, and Edit closes it first', async () => {
    const onEdit = vi.fn()
    section(onEdit)

    await userEvent.click(screen.getByRole('button', { name: 'Details Hotel · Skardu' }))
    const sheet = screen.getByRole('dialog', { name: 'Details' })
    expect(sheet).toHaveTextContent('Read view')
    await userEvent.click(within(sheet).getByRole('button', { name: 'Back' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Details Hotel · Skardu' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Edit details' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onEdit).toHaveBeenCalledOnce()
  })
})
