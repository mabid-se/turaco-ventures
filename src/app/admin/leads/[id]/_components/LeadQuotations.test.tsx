import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { LEAD_ID } from '@/test/handlers/lead-detail'
import { leadQuotationRows, listQuotationsHandler, QUOTATION_ID } from '@/test/handlers/quotations'
import { page } from '@/test/handlers/staff'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import LeadQuotations from './LeadQuotations'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))

function showCard(list = listQuotationsHandler()) {
  server.use(list.handler)
  renderWithQuery(<LeadQuotations leadId={LEAD_ID} />)
  return list
}

const card = () => screen.getByRole('region', { name: /^Quotations/ })

describe('LeadQuotations, the lead page card (spec M4-03 AC-1)', () => {
  it("lists the lead's quotations, newest first, each opening its page", async () => {
    const list = showCard()

    const rows = await screen.findAllByRole('link', { name: /^QT-/ })
    expect(rows.map((row) => row.getAttribute('href'))).toEqual([
      `/admin/quotations/${QUOTATION_ID}`,
      `/admin/quotations/${leadQuotationRows[1]!.id}`,
    ])
    expect(rows[0]).toHaveTextContent('QT-2026-0014')
    expect(rows[0]).toHaveTextContent('Draft')
    expect(rows[0]).toHaveTextContent('Trip · valid until December 1st, 2026')
    expect(rows[0]).toHaveTextContent('PKR 186,500')
    expect(rows[1]).toHaveTextContent('Sent')
    const query = new URL(list.requests[0]!.url).searchParams
    expect(query.get('leadId')).toBe(LEAD_ID)
    expect(query.get('pageSize')).toBe('50')
  })

  it('opens the builder for this lead from "Create quotation"', async () => {
    showCard()

    expect(within(card()).getByRole('link', { name: 'Create quotation' })).toHaveAttribute(
      'href',
      `/admin/quotations/new?leadId=${LEAD_ID}`,
    )
  })

  it('says when the lead has no quotations yet', async () => {
    showCard(listQuotationsHandler(() => HttpResponse.json(page([]))))

    expect(await screen.findByText('No quotations yet')).toBeInTheDocument()
    expect(within(card()).getByRole('link', { name: 'Create quotation' })).toBeInTheDocument()
  })

  it('shows a loading state until the quotations arrive', async () => {
    const slow = holdAnswer()
    showCard(
      listQuotationsHandler(async () => {
        await slow.held
        return HttpResponse.json(page(leadQuotationRows))
      }),
    )

    expect(screen.getByRole('status', { name: 'Loading the quotations' })).toHaveAttribute('aria-busy', 'true')
    slow.release()
    expect(await screen.findByRole('link', { name: /^QT-2026-0014/ })).toBeInTheDocument()
  })

  it('offers Try again when the quotations could not load', async () => {
    let failing = true
    showCard(
      listQuotationsHandler(() => (failing ? apiError(500, 'Down') : HttpResponse.json(page(leadQuotationRows)))),
    )

    expect(await screen.findByText('We could not load the quotations.')).toBeInTheDocument()
    failing = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('link', { name: /^QT-2026-0014/ })).toBeInTheDocument()
  })
})
