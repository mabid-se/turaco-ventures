import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { EXPENSE_ID, openReceiptHandler, PRIVATE_RECEIPT_LINK, RECEIPT_URL } from '@/test/handlers/expenses'
import { apiFailure } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import ReceiptViewer, { type ReceiptSource } from './ReceiptViewer'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()
beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace, push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

type Answer = (request: Request) => Response | Promise<Response>
type OpenerProps = { details?: string; source?: ReceiptSource }

/** A button that opens the viewer, as the form and the expense rows do. */
const Opener = ({ details, source = { expenseId: EXPENSE_ID } }: OpenerProps) => {
  const [isOpen, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        View receipt
      </button>
      <ReceiptViewer
        title="Receipt photo"
        details={details}
        source={source}
        open={isOpen}
        onClose={() => setOpen(false)}
      />
    </>
  )
}

function show(props: OpenerProps = {}, answer?: Answer) {
  const link = openReceiptHandler(answer)
  server.use(link.handler)
  renderWithQuery(<Opener {...props} />)
  return link
}
const open = () => userEvent.click(screen.getByRole('button', { name: 'View receipt' }))
const close = () => userEvent.click(screen.getByRole('button', { name: 'Close the receipt' }))

describe('ReceiptViewer (spec M6-03 AC-9, DESIGN.md receipt viewer)', () => {
  it('opens full screen with the title, the details and the close button focused', async () => {
    show({ details: 'December 10th, 2026, 7:50 AM · Cash · Usman Tariq' })
    await open()

    const viewer = await screen.findByRole('dialog', { name: 'Receipt photo' })
    expect(viewer).toHaveTextContent('December 10th, 2026, 7:50 AM · Cash · Usman Tariq')
    expect(screen.getByRole('button', { name: 'Close the receipt' })).toHaveFocus()
  })

  it('closes with Escape and gives focus back to its opener', async () => {
    show()
    await open()
    await screen.findByRole('dialog', { name: 'Receipt photo' })
    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'View receipt' })).toHaveFocus()
  })
})

describe('ReceiptViewer, a saved receipt (spec M9-09)', () => {
  it('asks for a link only when opened, and shows the photo from that very link (AC-1, AC-7)', async () => {
    const link = show()
    expect(link.requests).toHaveLength(0)

    await open()

    expect(await screen.findByRole('img', { name: 'Receipt photo' })).toHaveAttribute('src', PRIVATE_RECEIPT_LINK)
    expect(link.requests.map((request) => new URL(request.url).pathname)).toEqual([
      `/api/v1/admin/expenses/${EXPENSE_ID}/receipt`,
    ])
  })

  it('shows a receipt that is still in the public bucket the same way (AC-8)', async () => {
    show({}, () => HttpResponse.json({ url: RECEIPT_URL, expiresAt: '2026-12-10T10:25:00.000Z' }))
    await open()

    expect(await screen.findByRole('img', { name: 'Receipt photo' })).toHaveAttribute('src', RECEIPT_URL)
  })

  it('says it is loading until the photo is there, and can be closed meanwhile (AC-2)', async () => {
    const { held, release } = holdAnswer()
    show({}, async () => {
      await held
      return HttpResponse.json({ url: PRIVATE_RECEIPT_LINK, expiresAt: '2026-12-10T10:25:00.000Z' })
    })
    await open()
    expect(screen.getByRole('status', { name: 'Loading the receipt' })).toBeInTheDocument()

    release()
    const photo = await screen.findByRole('img', { name: 'Receipt photo' })
    expect(screen.getByRole('status', { name: 'Loading the receipt' })).toBeInTheDocument()
    fireEvent.load(photo)
    expect(screen.queryByRole('status', { name: 'Loading the receipt' })).not.toBeInTheDocument()

    await close()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('asks for a new link each time it is opened (AC-3)', async () => {
    let count = 0
    const link = show({}, () => {
      count += 1
      return HttpResponse.json({ url: `https://private.example.test/${count}`, expiresAt: '2026-12-10T10:25:00.000Z' })
    })
    await open()
    await screen.findByRole('img', { name: 'Receipt photo' })
    await close()
    await open()

    expect(await screen.findByRole('img', { name: 'Receipt photo' })).toHaveAttribute(
      'src',
      'https://private.example.test/2',
    )
    expect(link.requests).toHaveLength(2)
  })

  it('offers Try again with a new link when the photo does not load (AC-3)', async () => {
    const link = show()
    await open()
    fireEvent.error(await screen.findByRole('img', { name: 'Receipt photo' }))

    expect(screen.getByRole('alert')).toHaveTextContent('We could not open this receipt.')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('img', { name: 'Receipt photo' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(link.requests).toHaveLength(2)
  })

  it('offers Try again when the link cannot be made', async () => {
    let failing = true
    show({}, () =>
      failing
        ? apiFailure(503, 'File storage is not set up on this server')
        : HttpResponse.json({ url: PRIVATE_RECEIPT_LINK, expiresAt: '2026-12-10T10:25:00.000Z' }),
    )
    await open()

    expect(await screen.findByRole('alert')).toHaveTextContent('We could not open this receipt.')
    failing = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('img', { name: 'Receipt photo' })).toBeInTheDocument()
  })

  it('says when the receipt is gone, with nothing to try again', async () => {
    show({}, () => apiFailure(404, 'This expense has no receipt photo'))
    await open()

    expect(await screen.findByRole('alert')).toHaveTextContent('This receipt is no longer available.')
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('sends a signed-out person to sign in', async () => {
    show({}, () => apiFailure(401, 'Please sign in to continue'))
    await open()

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith(expect.stringMatching(/^\/login\?next=/)))
  })
})

describe('ReceiptViewer, a photo not saved yet (spec M9-09 AC-5)', () => {
  it("shows it from the person's own device, without asking for a link", async () => {
    const link = show({ source: { url: 'blob:preview' } })
    await open()

    expect(await screen.findByRole('img', { name: 'Receipt photo' })).toHaveAttribute('src', 'blob:preview')
    expect(link.requests).toHaveLength(0)
  })
})
