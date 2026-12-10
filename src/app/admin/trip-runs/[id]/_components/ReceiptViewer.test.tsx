import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import { RECEIPT_URL } from '@/test/handlers/expenses'

import ReceiptViewer from './ReceiptViewer'

/** A thumbnail that opens the viewer, as the form and the expense rows do. */
const Opener = ({ details }: { details?: string }) => {
  const [isOpen, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        View the receipt photo
      </button>
      <ReceiptViewer
        title="Receipt photo"
        details={details}
        url={RECEIPT_URL}
        open={isOpen}
        onClose={() => setOpen(false)}
      />
    </>
  )
}

describe('ReceiptViewer (spec M6-03 AC-9, DESIGN.md receipt viewer)', () => {
  it('opens full screen with the title, the photo and the close button focused', async () => {
    render(<Opener details="December 10th, 2026, 7:50 AM · Cash · Usman Tariq" />)

    await userEvent.click(screen.getByRole('button', { name: 'View the receipt photo' }))

    const viewer = await screen.findByRole('dialog', { name: 'Receipt photo' })
    expect(viewer).toHaveTextContent('December 10th, 2026, 7:50 AM · Cash · Usman Tariq')
    expect(screen.getByRole('img', { name: 'Receipt photo' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close the receipt' })).toHaveFocus()
  })

  it('closes with Escape and gives focus back to the thumbnail', async () => {
    render(<Opener />)
    const opener = screen.getByRole('button', { name: 'View the receipt photo' })

    await userEvent.click(opener)
    await screen.findByRole('dialog', { name: 'Receipt photo' })
    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

  it('closes with the close button', async () => {
    render(<Opener />)

    await userEvent.click(screen.getByRole('button', { name: 'View the receipt photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Close the receipt' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
