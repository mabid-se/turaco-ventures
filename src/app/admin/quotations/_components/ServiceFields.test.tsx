import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import NewQuotation from '@/app/admin/quotations/new/_components/NewQuotation'
import type { QuotationBody } from '@/lib/quotation-builder'
import { LEAD_ID } from '@/test/handlers/lead-detail'
import { builderHandlers } from '@/test/handlers/quotations'
import { renderWithQuery } from '@/test/render'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }))

async function showServices() {
  const calls = builderHandlers()
  calls.use()
  renderWithQuery(<NewQuotation leadId={LEAD_ID} role="admin" />)
  await userEvent.click(await screen.findByRole('button', { name: /^\d Services/ }))
  return calls
}

const services = () => screen.getByRole('region', { name: 'Services' })
const openService = async (name: RegExp) => userEvent.click(within(services()).getByRole('button', { name }))
const lastBody = async (requests: Request[]) => (await requests[requests.length - 1]!.clone().json()) as QuotationBody

describe('ServiceFields, prices (spec M4-03 AC-5)', () => {
  it("shows the API's rate under an empty price", async () => {
    await showServices()

    expect(await screen.findByText(/^Departure price: PKR 45,000\./)).toBeInTheDocument()
    await openService(/^Karim Hotel Skardu · Deluxe double/)
    expect(await screen.findByText(/^Rate on May 6th, 2027: PKR 9,500\./)).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Price a room a night' })).toHaveValue('')
  })

  it('sends a typed price for this quotation only, and "Use the rate" removes it', async () => {
    const calls = await showServices()
    await openService(/^Karim Hotel Skardu · Deluxe double/)

    await userEvent.type(screen.getByRole('textbox', { name: 'Price a room a night' }), '8000')

    expect(screen.getByText('Your price, for this quotation only.')).toBeInTheDocument()
    await waitFor(async () =>
      expect((await lastBody(calls.preview.requests)).items[1]).toMatchObject({ unitPrice: 8000 }),
    )

    await userEvent.click(screen.getByRole('button', { name: 'Use the rate' }))

    expect(screen.getByRole('textbox', { name: 'Price a room a night' })).toHaveValue('')
    // The same body as before the typed price: its answer may come from the cache, so check the line itself.
    const lines = () =>
      within(screen.getByRole('list', { name: 'Services' }))
        .getAllByRole('listitem')
        .map((line) => line.textContent)
    await waitFor(() => expect(lines()).toContain('Karim Hotel Skardu - Deluxe doublePKR 76,000'))
  })
})

describe('ServiceFields, choices (spec M4-03 UI states, Q3 A, Assumptions)', () => {
  it("offers the trip's scheduled departures from today, or a private trip", async () => {
    await showServices()

    await userEvent.click(within(services()).getByRole('combobox', { name: 'Departure' }))

    const options = await screen.findAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual([
      'Private trip on the travel start date',
      'May 6th, 2027',
      'May 13th, 2027',
    ])
  })

  it('shows "Not priced yet" on a service missing a choice and leaves it out of the totals', async () => {
    const calls = await showServices()

    await userEvent.click(
      within(screen.getByRole('group', { name: 'Add a service' })).getByRole('button', { name: 'Hotel' }),
    )

    expect(within(services()).getByRole('button', { name: /^New hotel.*Not priced yet/ })).toBeInTheDocument()
    await waitFor(() => expect(calls.preview.requests.length).toBeGreaterThan(0))
    expect((await lastBody(calls.preview.requests)).items).toHaveLength(3)
  })

  it('clears the room type when another hotel is picked', async () => {
    await showServices()
    await openService(/^Karim Hotel Skardu · Deluxe double/)

    await userEvent.click(screen.getByRole('combobox', { name: 'Hotel' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Apricot Garden Hotel' }))

    expect(screen.getByRole('combobox', { name: 'Room type' })).not.toHaveTextContent('Deluxe double')
  })
})
