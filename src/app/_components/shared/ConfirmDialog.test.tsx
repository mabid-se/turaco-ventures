import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'

import ConfirmDialog from './ConfirmDialog'

function renderDialog(props: Partial<ComponentProps<typeof ConfirmDialog>> = {}) {
  const handlers = { onConfirm: vi.fn(), onOpenChange: vi.fn() }
  render(
    <ConfirmDialog
      open
      title="Delete this hotel?"
      description="Pine Lodge will no longer appear on the website."
      confirmLabel="Delete hotel"
      pendingLabel="Deleting..."
      destructive
      {...handlers}
      {...props}
    />,
  )
  return handlers
}

describe('ConfirmDialog', () => {
  it('shows an alertdialog and confirms once per press', async () => {
    const { onConfirm } = renderDialog()

    const dialog = screen.getByRole('alertdialog', { name: 'Delete this hotel?' })
    expect(dialog).toHaveAccessibleDescription('Pine Lodge will no longer appear on the website.')
    const confirm = within(dialog).getByRole('button', { name: 'Delete hotel' })
    expect(confirm).toHaveAttribute('data-variant', 'destructive')

    await userEvent.click(confirm)
    expect(onConfirm).toHaveBeenCalledOnce()
  })

  it('keeps a side gap on phones and tablets, and scrolls when taller than the screen (spec M9-06 AC-1, AC-3, AC-5)', () => {
    renderDialog()

    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toHaveClass('inset-x-4', 'sm:inset-x-6', 'max-h-viewport-lg', 'overflow-y-auto')
    expect(dialog).not.toHaveClass('w-full')
  })

  it('cancels with the Cancel button and with Escape', async () => {
    const { onOpenChange } = renderDialog()

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onOpenChange).toHaveBeenLastCalledWith(false)

    onOpenChange.mockClear()
    await userEvent.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('locks while pending, so a second press does nothing', async () => {
    const { onConfirm, onOpenChange } = renderDialog({ isPending: true })

    const confirm = screen.getByRole('button', { name: 'Deleting...' })
    expect(confirm).toBeDisabled()
    expect(confirm).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()

    await userEvent.click(confirm)
    await userEvent.keyboard('{Escape}')
    expect(onConfirm).not.toHaveBeenCalled()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('uses the default variant when the action is not destructive', () => {
    renderDialog({ destructive: false, title: 'Send the quotation?', confirmLabel: 'Send' })

    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('data-variant', 'default')
  })

  it('takes its own cancel label, a longer body and an error line (spec M2-06 Error behavior)', () => {
    renderDialog({
      cancelLabel: 'Keep active',
      description: 'Deactivating signs them out everywhere.',
      children: 'Bilal Ahmed is signed out at once.',
      error: 'We could not deactivate this account. Try again.',
    })

    const dialog = screen.getByRole('alertdialog')
    expect(within(dialog).getByRole('button', { name: 'Keep active' })).toBeInTheDocument()
    expect(within(dialog).getByText('Bilal Ahmed is signed out at once.')).toBeInTheDocument()
    expect(within(dialog).getByRole('alert')).toHaveTextContent('We could not deactivate this account. Try again.')
  })
})
