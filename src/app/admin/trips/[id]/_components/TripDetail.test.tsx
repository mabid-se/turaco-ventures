import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import {
  archiveTripHandler,
  NARAN_TRIP,
  tripDestinationsHandler,
  tripDetailHandler,
  updateTripHandler,
} from '@/test/handlers/admin-trips'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import TripDetail from './TripDetail'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

// The text editor is a large package: load it once, with room for a busy machine (as RichTextField's test does).
beforeAll(() => import('@/app/admin/_components/RichTextField/Editor'), 30_000)

const push = vi.fn()
beforeEach(() => {
  // Today in Pakistan is December 5th, 2026, so the May 2027 departures are upcoming.
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-05T09:00:00.000Z') })
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push } as unknown as ReturnType<typeof useRouter>)
  server.use(tripDestinationsHandler().handler)
})
afterEach(() => {
  toast.dismiss()
  vi.useRealTimers()
})

function showTrip({ canEdit = true, answer }: { canEdit?: boolean; answer?: () => Response } = {}) {
  server.use(tripDetailHandler(answer).handler)
  renderWithQuery(
    <>
      <TripDetail id={NARAN_TRIP.id} canEdit={canEdit} />
      <Toaster />
    </>,
  )
}

const NARAN = 'Naran, Kaghan & Babusar Top'
const section = (name: string) => screen.getByRole('region', { name })
const glance = () => within(screen.getByRole('complementary', { name: 'At a glance' }))

async function openDetailsDialog() {
  await userEvent.click(
    await within(await screen.findByRole('region', { name: 'Details' })).findByRole('button', { name: 'Edit details' }),
  )
  return screen.findByRole('dialog', { name: 'Edit details' })
}

describe('TripDetail, the page (spec M3-06 AC-7, AC-8)', () => {
  it('shows the header, At a glance and the ready checks', async () => {
    showTrip()

    expect(await screen.findByRole('heading', { level: 1, name: NARAN })).toBeInTheDocument()
    expect(screen.getByText('3 days · Every Thursday from Islamabad · Changed November 26th, 2026')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View on website' })).toHaveAttribute('href', '/trips/naran-kaghan-babusar')
    expect(glance().getByText('From PKR 16,500 per person')).toBeInTheDocument()
    expect(glance().getByText('3 days · Both · from Islamabad, Lahore')).toBeInTheDocument()
    expect(glance().getByText('Friends and solo')).toBeInTheDocument()
    expect(glance().getByText('May 6th, 2027 · 2 seats left')).toBeInTheDocument()
    expect(glance().getByText('November 26th, 2026')).toBeInTheDocument()
    expect(glance().getByText('3 of 3 days · 5 included · 4 not included')).toBeInTheDocument()
    const checks = within(glance().getByRole('list', { name: 'Ready for the website' })).getAllByRole('listitem')
    expect(checks.map((check) => check.textContent)).toEqual([
      'Description and highlights: done',
      'Itinerary matches the 3 days: done',
      'A cover photo: done',
      'An upcoming departure: done',
      'Captions on every photo (2 of 3): not yet',
    ])
  })

  it('says the website shows "Price on request" when the price is hidden, and hides "View on website" for a draft (AC-8)', async () => {
    showTrip({ answer: () => HttpResponse.json({ ...NARAN_TRIP, isPricePublic: false, isPublished: false }) })

    await screen.findByRole('heading', { level: 1, name: NARAN })
    expect(glance().getByText('Price on request')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'View on website' })).not.toBeInTheDocument()
  })

  it('shows the Details, Photos, Itinerary, Included and Departures sections (M3-07 AC-11)', async () => {
    showTrip()

    await screen.findByRole('heading', { level: 1, name: NARAN })
    const details = within(section('Details'))
    expect(details.getByText('3 days · Both · PKR 16,500 · Published')).toBeInTheDocument()
    expect(details.getByText('Islamabad (main), Lahore')).toBeInTheDocument()
    expect(details.getByText('Every Thursday · May–Sep · Private groups of 10 or more on any date')).toBeInTheDocument()
    expect(details.getByText('Both: fixed dates and private groups')).toBeInTheDocument()
    expect(details.getByText('Babusar Top at 4,173 m')).toBeInTheDocument()
    expect(details.getByRole('link', { name: 'Naran & Kaghan' })).toHaveAttribute('href', '/destinations/naran-kaghan')
    expect(within(section('Photos')).getByText('Babusar Top')).toBeInTheDocument()
    expect(within(section('Itinerary')).getByText('Day 1 · Islamabad to Naran')).toBeInTheDocument()
    expect(within(section('Included and not included')).getByText('Breakfast and dinner')).toBeInTheDocument()
    expect(within(section('Departures')).getByText('May 6th, 2027 · Thursday to Saturday')).toBeInTheDocument()
  })

  it('opens the photo editor from "Edit photos" (AC-6)', async () => {
    showTrip()

    await userEvent.click(
      await within(await screen.findByRole('region', { name: 'Photos' })).findByRole('button', { name: 'Edit photos' }),
    )

    expect(await screen.findByRole('dialog', { name: 'Edit photos' })).toBeInTheDocument()
  })
})

describe('TripDetail, who added it (spec M3-10 AC-7)', () => {
  it('shows who added it under the title', async () => {
    showTrip()
    expect(await screen.findByText('Added by Hina Raza')).toBeInTheDocument()
  })
})

describe('TripDetail, Details (spec M3-06 AC-4, AC-5)', () => {
  it('shows the saved values, saves only the changed fields and toasts', async () => {
    const update = updateTripHandler()
    server.use(update.handler)
    showTrip()

    const dialog = await openDetailsDialog()
    expect(within(dialog).getByText('No changes yet')).toBeInTheDocument()
    expect(within(dialog).getByRole('radio', { name: 'Both' })).toBeChecked()
    expect(within(dialog).getByRole('checkbox', { name: 'Families' })).toBeChecked()
    expect(await within(dialog).findByRole('checkbox', { name: 'Naran & Kaghan' })).toBeChecked()
    expect(within(dialog).getByRole('spinbutton', { name: 'Duration in days' })).toHaveValue(3)
    await userEvent.click(within(dialog).getByRole('switch', { name: 'Show price publicly' }))
    await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Hunza Valley' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Details saved')).toBeInTheDocument()
    expect(screen.getByText('The website shows the change within a minute.')).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({
      destinationIds: ['b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e', '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d'],
      isPricePublic: false,
    })
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit details' })).not.toBeInTheDocument())
  })

  it('keeps the dialog open with a taken web address on its field', async () => {
    server.use(updateTripHandler(() => apiError(409, 'Slug already in use')).handler)
    showTrip()

    const dialog = await openDetailsDialog()
    const slug = within(dialog).getByRole('textbox', { name: 'Web address (optional)' })
    await userEvent.clear(slug)
    await userEvent.type(slug, 'hunza-attabad-lake')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(await within(dialog).findByText('This web address is already used by another trip')).toBeInTheDocument()
  })
})

describe('TripDetail, roles and states (spec M3-06 AC-9)', () => {
  it('archives from the page, toasts and goes back to the list', async () => {
    const archive = archiveTripHandler()
    server.use(archive.handler)
    showTrip()

    await userEvent.click(await screen.findByRole('button', { name: 'Archive trip' }))
    const dialog = await screen.findByRole('alertdialog', { name: `Archive ${NARAN}?` })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Trip archived')).toBeInTheDocument()
    expect(push).toHaveBeenCalledWith('/admin/trips')
  })

  it('shows "Read only" and no edit or archive buttons for read-only roles', async () => {
    showTrip({ canEdit: false })

    await screen.findByRole('heading', { level: 1, name: NARAN })
    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Edit|Archive|Add departure|^Change the/ })).not.toBeInTheDocument()
    expect(within(section('Itinerary')).getByText('Day 1 · Islamabad to Naran')).toBeInTheDocument()
  })

  it('shows "Trip not found" for an unknown id', async () => {
    showTrip({ answer: () => apiError(404, 'Trip not found') })

    expect(await screen.findByText('Trip not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to trips' })).toHaveAttribute('href', '/admin/trips')
  })

  it('shows the load error with "Try again"', async () => {
    showTrip({ answer: () => HttpResponse.json({ message: 'Down' }, { status: 500 }) })

    expect(await screen.findByText('We could not load this trip')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
