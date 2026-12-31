import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { NARAN_TRIP } from '@/test/handlers/admin-trips'
import { publicSiteHandler } from '@/test/handlers/public-site'
import { apiError } from '@/test/handlers/staff-invites'
import {
  archiveTripCostHandler,
  copyTripCostHandler,
  NARAN_COSTS,
  SUMMER_2027,
  tripCostsHandler,
  usePriceHandler,
  WINTER_2026,
} from '@/test/handlers/trip-costs'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import TripCosts from './TripCosts'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))
afterEach(() => toast.dismiss())

function showCosts(answer?: () => Response) {
  const costs = tripCostsHandler(answer)
  server.use(costs.handler)
  renderWithQuery(
    <>
      <TripCosts tripId={NARAN_TRIP.id} />
      <Toaster />
    </>,
  )
  return costs
}

const version = (name: string) => screen.findByRole('listitem', { name })
const cityOf = (card: HTMLElement, name: string) => within(within(card).getByRole('group', { name }))
const openMenu = async (name: string) =>
  userEvent.click(within(await version(name)).getByRole('button', { name: `More actions for ${name}` }))

describe('the cost page (spec M9-01 AC-1, AC-2)', () => {
  it("shows the trip's price now and the versions, newest first", async () => {
    showCosts()

    expect(await screen.findByRole('heading', { level: 1, name: 'Trip costs' })).toBeInTheDocument()
    expect(screen.getByText(`${NARAN_TRIP.title} · 3 days · only the super admin sees this page`)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: NARAN_TRIP.title })).toHaveAttribute(
      'href',
      `/admin/trips/${NARAN_TRIP.slug}`,
    )
    expect(screen.getByText('PKR 16,500')).toBeInTheDocument()
    const names = within(screen.getByRole('list', { name: 'Cost versions' }))
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent)
    expect(names).toEqual([SUMMER_2027.name, WINTER_2026.name])
  })

  it('shows days, people, total, warnings and the figures of each city', async () => {
    showCosts()
    const card = await version(SUMMER_2027.name)

    expect(within(card).getByText('3 days · 24 people: 21 paying, 3 staff')).toBeInTheDocument()
    expect(within(card).getByText('PKR 346,170')).toBeInTheDocument()
    expect(within(card).getByText('Hotel nights add up to 3; a 3-day trip has 2')).toBeInTheDocument()
    const lahore = () => cityOf(card, 'From Lahore, a person')
    expect(lahore().getByText('PKR 18,783')).toBeInTheDocument()
    expect(lahore().getByText('PKR 19,500')).toBeInTheDocument()
    expect(lahore().getByText('Profit')).toBeInTheDocument()
    expect(lahore().getByText('PKR 717')).toBeInTheDocument()
  })

  it('names a loss, a missing selling price and the price used before', async () => {
    showCosts()
    const card = await version(WINTER_2026.name)

    const islamabad = () => cityOf(card, 'From Islamabad, a person')
    expect(islamabad().getByText('Loss')).toBeInTheDocument()
    expect(islamabad().getByText('- PKR 527')).toBeInTheDocument()
    expect(islamabad().queryByText('Profit')).not.toBeInTheDocument()
    const lahore = () => cityOf(card, 'From Lahore, a person')
    expect(lahore().getByText('No selling price yet')).toBeInTheDocument()
    expect(lahore().getByText('None yet')).toBeInTheDocument()
    expect(within(card).getByText('PKR 16,500 was used as the trip price on March 14th, 2026')).toBeInTheDocument()
  })

  it('says so when there are no versions', async () => {
    showCosts(() => HttpResponse.json({ ...NARAN_COSTS, versions: [] }))

    expect(await screen.findByRole('heading', { name: 'No cost versions yet' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Add version' })).toHaveLength(1)
  })

  it('shows "Trip not found" with a way back on a 404', async () => {
    showCosts(() => apiError(404, 'Trip not found'))

    expect(await screen.findByRole('heading', { name: 'Trip not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to trips' })).toHaveAttribute('href', '/admin/trips')
  })

  it('offers Try again when the load fails', async () => {
    let fails = true
    showCosts(() => (fails ? apiError(500, 'x') : HttpResponse.json(NARAN_COSTS)))

    expect(await screen.findByText('We could not load the costs')).toBeInTheDocument()
    fails = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await version(SUMMER_2027.name)).toBeInTheDocument()
  })
})

describe('copy and archive (spec M9-01 AC-6)', () => {
  it('copies a version and shows the new list', async () => {
    const copy = copyTripCostHandler()
    server.use(copy.handler)
    const costs = showCosts()

    await openMenu(SUMMER_2027.name)
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Copy' }))

    expect(await screen.findByText('Version copied')).toBeInTheDocument()
    expect(screen.getByText('Summer 2027, coaster (copy)')).toBeInTheDocument()
    expect(copy.requests[0]?.url).toContain(`/${SUMMER_2027.id}/duplicate`)
    await waitFor(() => expect(costs.requests).toHaveLength(2))
  })

  it('says so when the copy fails', async () => {
    server.use(copyTripCostHandler(() => apiError(500, 'x')).handler)
    showCosts()

    await openMenu(SUMMER_2027.name)
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Copy' }))

    expect(await screen.findByText('We could not copy the version')).toBeInTheDocument()
  })

  it('asks before it archives', async () => {
    const archive = archiveTripCostHandler()
    server.use(archive.handler)
    showCosts()

    await openMenu(SUMMER_2027.name)
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Archive' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Archive this version?' })
    expect(archive.requests).toHaveLength(0)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Version archived')).toBeInTheDocument()
    expect(archive.requests).toHaveLength(1)
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
  })
})

describe('Use this price (spec M9-01 AC-7, AC-8)', () => {
  const usePrice = async () => {
    const card = await version(SUMMER_2027.name)
    await userEvent.click(within(card).getByRole('button', { name: 'Use this price, Islamabad, PKR 17,500' }))
    return screen.findByRole('alertdialog', { name: 'Change the trip price?' })
  }

  it('asks with the old and new price, then changes the trip and refreshes the website', async () => {
    const use = usePriceHandler()
    const site = publicSiteHandler()
    server.use(use.handler, site.handler)
    let used = false
    showCosts(() =>
      HttpResponse.json(
        used
          ? {
              ...NARAN_COSTS,
              tripPrice: 17500,
              versions: [{ ...SUMMER_2027, usedPrice: 17500, usedPriceAt: '2026-12-31T09:30:00.000Z' }],
            }
          : NARAN_COSTS,
      ),
    )

    const dialog = await usePrice()
    expect(within(dialog).getByText('From "Summer 2027, coaster", Islamabad.')).toBeInTheDocument()
    expect(within(dialog).getByText('Price now')).toBeInTheDocument()
    expect(within(dialog).getByText('PKR 16,500')).toBeInTheDocument()
    expect(within(dialog).getByText('PKR 17,500')).toBeInTheDocument()
    expect(use.requests).toHaveLength(0)
    used = true
    await userEvent.click(within(dialog).getByRole('button', { name: 'Change to PKR 17,500' }))

    expect(await screen.findByText('Trip price changed')).toBeInTheDocument()
    expect(await use.requests[0]!.json()).toEqual({ cityId: 'city-isb' })
    expect(await screen.findByText('PKR 17,500 was used as the trip price on December 31st, 2026')).toBeInTheDocument()
    await waitFor(() => expect(site.requests).toHaveLength(1))
  })

  it('changes nothing when the owner keeps the price', async () => {
    const use = usePriceHandler()
    server.use(use.handler)
    showCosts()

    const dialog = await usePrice()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep PKR 16,500' }))

    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(use.requests).toHaveLength(0)
  })

  it('keeps the question open with the reason when it fails', async () => {
    server.use(usePriceHandler(() => apiError(404, 'Cost version not found')).handler)
    showCosts()

    const dialog = await usePrice()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Change to PKR 17,500' }))

    expect(await within(dialog).findByText('Cost version not found')).toBeInTheDocument()
  })

  it('is off for a city without a selling price, and says why', async () => {
    showCosts()
    const card = await version(WINTER_2026.name)
    const lahore = () => cityOf(card, 'From Lahore, a person')
    const button = lahore().getByRole('button', { name: 'Use this price, Lahore' })

    expect(button).toBeDisabled()
    expect(button).toHaveAccessibleDescription('Type a selling price first.')
  })
})
