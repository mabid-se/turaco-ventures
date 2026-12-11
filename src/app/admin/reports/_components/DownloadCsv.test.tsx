import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { tripRunsReportCsvHandler } from '@/test/handlers/reports'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import DownloadCsv from './DownloadCsv'

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type Answer = (request: Request) => Response | Promise<Response>

// jsdom has no object URLs; the browser API is stubbed so the saved file can be checked.
const saved: string[] = []
beforeEach(() => {
  saved.length = 0
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:csv', revokeObjectURL: vi.fn() }))
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    saved.push(this.download)
  })
})
afterEach(() => {
  toast.dismiss()
  vi.restoreAllMocks()
})

function showButton(answer?: Answer) {
  const csv = tripRunsReportCsvHandler(answer)
  server.use(csv.handler)
  renderWithQuery(
    <>
      <DownloadCsv range={{ from: '2026-12-01', to: '2026-12-31' }} />
      <Toaster />
    </>,
  )
  return { csv }
}

describe('DownloadCsv (spec M6-06 AC-10)', () => {
  it("saves the API's CSV of the range under its name, with a toast", async () => {
    const { csv } = showButton()

    await userEvent.click(screen.getByRole('button', { name: 'Download CSV' }))

    expect(await screen.findByText('Downloading trip-runs-2026-12-01-to-2026-12-31.csv')).toBeInTheDocument()
    expect(screen.getByText('One line per run and a Total line; it opens in Excel.')).toBeInTheDocument()
    await vi.waitFor(() => expect(saved).toEqual(['trip-runs-2026-12-01-to-2026-12-31.csv']))
    expect(csv.requests).toHaveLength(1)
    expect(Object.fromEntries(new URL(csv.requests[0]!.url).searchParams)).toEqual({
      from: '2026-12-01',
      to: '2026-12-31',
    })
  })

  it('is busy while the file downloads, so a second tap asks nothing', async () => {
    const { held, release } = holdAnswer()
    const { csv } = showButton(async () => {
      await held
      return new HttpResponse(new Blob(['Total'], { type: 'text/csv' }), { headers: { 'Content-Type': 'text/csv' } })
    })
    const button = screen.getByRole('button', { name: 'Download CSV' })

    await userEvent.click(button)
    await vi.waitFor(() => expect(button).toBeDisabled())
    await userEvent.click(button)
    release()

    await vi.waitFor(() => expect(saved).toHaveLength(1))
    expect(csv.requests).toHaveLength(1)
  })

  it('says when the download failed', async () => {
    showButton(() => HttpResponse.error())

    await userEvent.click(screen.getByRole('button', { name: 'Download CSV' }))

    expect(await screen.findByText('We could not download the CSV')).toBeInTheDocument()
    expect(saved).toEqual([])
  })
})
