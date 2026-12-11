import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { archivePaymentHandler, paymentListHandler } from '@/test/handlers/payments'
import { apiFailure, tripRun } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import TripRunPayments from '.'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
afterEach(() => toast.dismiss())

type Answer = (request: Request) => Response | Promise<Response>

function showArchive(answer?: Answer) {
  const archive = archivePaymentHandler(answer)
  const list = paymentListHandler()
  server.use(archive.handler, list.handler)
  renderWithQuery(
    <>
      <TripRunPayments run={tripRun()} role="accounts" page={1} onPageChange={vi.fn()} />
      <Toaster />
    </>,
  )
  return { archive, list }
}

const open = async () => {
  await userEvent.click((await screen.findAllByRole('button', { name: 'Actions for RC-2026-0052' }))[0]!)
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Archive' }))
  return screen.findByRole('alertdialog', { name: 'Archive payment RC-2026-0052?' })
}

describe('ArchivePayment (spec M6-05 AC-8)', () => {
  it('names the payment and what archiving does', async () => {
    showArchive()
    const dialog = within(await open())

    expect(dialog.getByText('PKR 100,000 · December 6th, 2026')).toBeInTheDocument()
    expect(
      dialog.getByText(
        'It leaves the payments list, the totals and the reports. Its receipt number is never used again.',
      ),
    ).toBeInTheDocument()
  })

  it('archives once after the confirm, with a toast, and asks for the list again', async () => {
    const { archive, list } = showArchive()
    const dialog = within(await open())

    await userEvent.click(dialog.getByRole('button', { name: 'Archive payment' }))

    expect(await screen.findByText('Payment archived')).toBeInTheDocument()
    expect(screen.getByText('RC-2026-0052 · PKR 100,000. The totals are updated.')).toBeInTheDocument()
    expect(archive.requests).toHaveLength(1)
    await waitFor(() => expect(list.requests.length).toBeGreaterThan(1))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('closes on Keep payment without archiving', async () => {
    const { archive } = showArchive()
    const dialog = within(await open())

    await userEvent.click(dialog.getByRole('button', { name: 'Keep payment' }))

    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(archive.requests).toHaveLength(0)
  })

  it('says a payment already gone is not found, and asks for the list again', async () => {
    const { list } = showArchive(() => apiFailure(404, 'Payment not found'))
    const dialog = within(await open())

    await userEvent.click(dialog.getByRole('button', { name: 'Archive payment' }))

    expect(await dialog.findByText('Payment not found')).toBeInTheDocument()
    await waitFor(() => expect(list.requests.length).toBeGreaterThan(1))
  })

  it('keeps the dialog open when the server cannot be reached', async () => {
    showArchive(() => HttpResponse.error())
    const dialog = within(await open())

    await userEvent.click(dialog.getByRole('button', { name: 'Archive payment' }))

    expect(await dialog.findByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
  })
})
