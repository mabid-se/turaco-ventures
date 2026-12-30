import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { apiError } from '@/test/handlers/staff-invites'
import { COMPANY_PRICES, companyPricesHandler, NARAN_COSTS, tripCostsHandler } from '@/test/handlers/trip-costs'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import TripCosts from './TripCosts'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))
afterEach(() => toast.dismiss())

const EMPTY = { data: [], average: null }

async function showCompanies(companyPrices: typeof COMPANY_PRICES = COMPANY_PRICES) {
  let current = companyPrices
  server.use(tripCostsHandler(() => HttpResponse.json({ ...NARAN_COSTS, companyPrices: current })).handler)
  renderWithQuery(
    <>
      <TripCosts tripId={NARAN_COSTS.tripId} />
      <Toaster />
    </>,
  )
  await screen.findByRole('region', { name: "Other companies' prices" })
  return (next: typeof COMPANY_PRICES) => (current = next)
}
const section = () => within(screen.getByRole('region', { name: "Other companies' prices" }))

describe("other companies' prices (spec M9-01 AC-9)", () => {
  it('shows each company with its city and note, and the average', async () => {
    await showCompanies()

    const [first, second] = section().getAllByRole('listitem')
    expect(first).toHaveTextContent('Blue Sky ToursIslamabad · Facebook post, November 2026PKR 17,000')
    expect(second).toHaveTextContent('Karakoram Weekend TripsPKR 15,900')
    expect(section().getByText('Average')).toBeInTheDocument()
    expect(section().getByText('PKR 16,450')).toBeInTheDocument()
  })

  it('saves the whole list and shows the new average', async () => {
    const change = await showCompanies()
    const blueSky = COMPANY_PRICES.data[0]!
    const saved = { data: [blueSky, { name: 'Hill Trips', price: 18000, city: null, note: null }], average: 17500 }
    const save = companyPricesHandler(() => {
      change(saved)
      return HttpResponse.json(saved)
    })
    server.use(save.handler)

    await userEvent.click(section().getByRole('button', { name: 'Edit list' }))
    await userEvent.click(section().getByRole('button', { name: 'Remove Karakoram Weekend Trips' }))
    await userEvent.click(section().getByRole('button', { name: 'Add company' }))
    await userEvent.type(section().getAllByRole('textbox', { name: 'Company' })[1]!, 'Hill Trips')
    await userEvent.type(section().getAllByRole('textbox', { name: 'Price a person' })[1]!, '18,000')
    await userEvent.click(section().getByRole('button', { name: 'Save list' }))

    expect(await screen.findByText('List saved')).toBeInTheDocument()
    expect(await save.requests[0]!.json()).toEqual({ companies: saved.data })
    expect(await section().findByText('PKR 17,500')).toBeInTheDocument()
  })

  it('can be emptied', async () => {
    const change = await showCompanies()
    const save = companyPricesHandler(() => {
      change(EMPTY)
      return HttpResponse.json(EMPTY)
    })
    server.use(save.handler)

    await userEvent.click(section().getByRole('button', { name: 'Edit list' }))
    await userEvent.click(section().getByRole('button', { name: 'Remove Karakoram Weekend Trips' }))
    await userEvent.click(section().getByRole('button', { name: 'Remove Blue Sky Tours' }))
    await userEvent.click(section().getByRole('button', { name: 'Save list' }))

    expect(await section().findByRole('heading', { name: 'No prices from other companies yet' })).toBeInTheDocument()
    expect(await save.requests[0]!.json()).toEqual({ companies: [] })
  })

  it('marks an unfinished company and sends nothing', async () => {
    await showCompanies(EMPTY)
    const save = companyPricesHandler()
    server.use(save.handler)

    await userEvent.click(section().getByRole('button', { name: 'Add company' }))
    await userEvent.click(section().getByRole('button', { name: 'Save list' }))

    const name = section().getByRole('textbox', { name: 'Company' })
    expect(name).toHaveAccessibleDescription('Type a name')
    expect(name).toHaveFocus()
    expect(section().getByRole('textbox', { name: 'Price a person' })).toHaveAccessibleDescription('Type 1 or more')
    expect(save.requests).toHaveLength(0)
  })

  it('keeps the list and says so when the save fails', async () => {
    await showCompanies()
    server.use(companyPricesHandler(() => apiError(500, 'x')).handler)

    await userEvent.click(section().getByRole('button', { name: 'Edit list' }))
    await userEvent.click(section().getByRole('button', { name: 'Save list' }))

    expect(await screen.findByText('We could not save the list')).toBeInTheDocument()
    expect(section().getAllByRole('textbox', { name: 'Company' })[0]).toHaveValue('Blue Sky Tours')
  })
})
