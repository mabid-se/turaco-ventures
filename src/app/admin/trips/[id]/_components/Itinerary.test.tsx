import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { tripDetailKey } from '@/hooks/use-admin-trips'
import type { TripDetail } from '@/lib/trips-admin'
import { saveDaysHandler } from '@/test/handlers/admin-trip-content'
import { NARAN_TRIP } from '@/test/handlers/admin-trips'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import Itinerary from './Itinerary'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }))

// The text editor is a large package: load it once, with room for a busy machine (as RichTextField's test does).
beforeAll(() => import('@/app/admin/_components/RichTextField/Editor'), 30_000)
afterEach(() => toast.dismiss())

function showItinerary(trip: TripDetail = NARAN_TRIP, canEdit = true) {
  const view = renderWithQuery(
    <>
      <Itinerary trip={trip} canEdit={canEdit} />
      <Toaster />
    </>,
  )
  view.client.setQueryData(tripDetailKey(trip.id), trip)
  return view
}

const card = () => within(screen.getByRole('region', { name: 'Itinerary' }))

async function openEditor() {
  await userEvent.click(card().getByRole('button', { name: 'Edit itinerary' }))
  return screen.findByRole('dialog', { name: 'Edit itinerary' })
}

const dayTitles = (dialog: HTMLElement) =>
  within(within(dialog).getByRole('list', { name: 'Itinerary, day by day' }))
    .getAllByRole('listitem')
    .map((row) => within(row).getByText(/^Day \d+:/).textContent)

describe('Itinerary, the read view (spec M3-07 AC-1)', () => {
  it('shows each day with its stops, meals, night and travel time', () => {
    showItinerary()

    expect(card().getByText('Day 1 · Islamabad to Naran')).toBeInTheDocument()
    expect(card().getByText('Dinner · night in Naran · about 9 hours')).toBeInTheDocument()
    expect(card().getByText('7:00 AM')).toBeInTheDocument()
    expect(card().getByText('Pickup in Islamabad')).toBeInTheDocument()
    expect(card().getByText('Day 3 · Naran to Islamabad')).toBeInTheDocument()
  })

  it('says "No days yet" without days, and shows no Edit for read-only roles', () => {
    showItinerary({ ...NARAN_TRIP, days: [] }, false)

    expect(card().getByText('No days yet. Add 3 days, one for each day of the trip.')).toBeInTheDocument()
    expect(card().queryByRole('button', { name: 'Edit itinerary' })).not.toBeInTheDocument()
  })
})

describe('Itinerary, the dialog (spec M3-07 AC-2, AC-4)', () => {
  it('moves a day and saves the whole list once', async () => {
    const save = saveDaysHandler()
    server.use(save.handler)
    const { client } = showItinerary()

    const dialog = await openEditor()
    expect(within(dialog).getByText('3 of 3 days')).toBeInTheDocument()
    expect(within(dialog).getByText('No changes yet')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Move day 3 up' }))
    expect(dayTitles(dialog)).toEqual([
      'Day 1: Islamabad to Naran',
      'Day 2: Naran to Islamabad',
      'Day 3: Saif-ul-Malook, Lulusar and Babusar Top',
    ])
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save itinerary' }))

    expect(await screen.findByText('Itinerary saved')).toBeInTheDocument()
    expect(screen.getByText('3 days, shown on the trip page.')).toBeInTheDocument()
    expect(save.requests).toHaveLength(1)
    const body = (await save.requests[0]!.json()) as { days: { title: string }[]; startsNightBefore: boolean }
    expect(body.startsNightBefore).toBe(false)
    expect(body.days.map((sent) => sent.title)).toEqual([
      'Islamabad to Naran',
      'Naran to Islamabad',
      'Saif-ul-Malook, Lulusar and Babusar Top',
    ])
    expect(client.getQueryData<TripDetail>(tripDetailKey(NARAN_TRIP.id))?.days[1]?.title).toBe('Naran to Islamabad')
  })

  it('warns and keeps Save off while the day count differs, and a new day asks for its title and details', async () => {
    showItinerary()

    const dialog = await openEditor()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete day 3' }))
    expect(
      within(dialog).getByText(
        'This trip has 3 days; the itinerary has 2. Add a day, or change the duration in Details, then save.',
      ),
    ).toBeInTheDocument()
    expect(within(dialog).getByText('2 of 3 days')).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Save itinerary' })).toBeDisabled()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Add day' }))
    const day = await screen.findByRole('dialog', { name: 'Day 3: New day' })
    await userEvent.click(within(day).getByRole('button', { name: 'Done' }))
    expect(await within(day).findByText("Enter the day's title")).toBeInTheDocument()
    expect(within(day).getByText('Write what happens on this day')).toBeInTheDocument()
    await userEvent.click(within(day).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: /New day/ })).not.toBeInTheDocument())
    expect(dayTitles(dialog)).toHaveLength(2)
  })

  it('keeps the dialog open with the API message when the save fails', async () => {
    server.use(saveDaysHandler(() => apiError(400, "Add one day for each of the trip's 3 days")).handler)
    showItinerary()

    const dialog = await openEditor()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Move day 1 down' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save itinerary' }))

    expect(await within(dialog).findByText("Add one day for each of the trip's 3 days")).toBeInTheDocument()
  })
})

describe('Itinerary, one day (spec M3-07 AC-3)', () => {
  it('asks for the title and details, and keeps stops, meals, night and travel time', async () => {
    showItinerary()

    const dialog = await openEditor()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Edit day 2' }))
    const day = await screen.findByRole('dialog', { name: 'Day 2: Saif-ul-Malook, Lulusar and Babusar Top' })
    await userEvent.clear(within(day).getByRole('textbox', { name: 'Title' }))
    await userEvent.click(within(day).getByRole('button', { name: 'Done' }))
    expect(await within(day).findByText("Enter the day's title")).toBeInTheDocument()

    await userEvent.type(within(day).getByRole('textbox', { name: 'Title' }), 'Lakes day')
    await userEvent.click(within(day).getByRole('button', { name: 'Add a stop' }))
    expect(within(day).getByText('1 of 15 · Pakistan time; they need not be in order')).toBeInTheDocument()
    await userEvent.type(within(day).getByLabelText('Stop 1 time'), '08:00')
    await userEvent.type(within(day).getByRole('textbox', { name: 'Stop 1' }), 'Jeeps to the lake')
    await userEvent.click(within(day).getByRole('checkbox', { name: 'Lunch' }))
    await userEvent.clear(within(day).getByRole('textbox', { name: 'Travel time (optional)' }))
    await userEvent.click(within(day).getByRole('button', { name: 'Done' }))

    await waitFor(() => expect(screen.queryByRole('dialog', { name: /Day 2:/ })).not.toBeInTheDocument())
    const row = within(within(dialog).getByRole('list', { name: 'Itinerary, day by day' })).getAllByRole('listitem')[1]!
    expect(within(row).getByText('Day 2: Lakes day')).toBeInTheDocument()
    expect(within(row).getByText('Breakfast, lunch and dinner · night in Naran')).toBeInTheDocument()
  })
})

describe('Itinerary, Day 0 (spec M3-07 AC-5)', () => {
  it('numbers the days from 0 with the switch on, counts Day 0, and sends the switch', async () => {
    const save = saveDaysHandler()
    server.use(save.handler)
    showItinerary({ ...NARAN_TRIP, durationDays: 2 })

    const dialog = await openEditor()
    expect(within(dialog).getByRole('button', { name: 'Save itinerary' })).toBeDisabled()
    await userEvent.click(within(dialog).getByRole('switch', { name: 'Starts the night before (Day 0)' }))
    expect(dayTitles(dialog)).toEqual([
      'Day 0: Islamabad to Naran',
      'Day 1: Saif-ul-Malook, Lulusar and Babusar Top',
      'Day 2: Naran to Islamabad',
    ])
    expect(within(dialog).getByText('3 of 3 days')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save itinerary' }))

    expect(await screen.findByText('3 days, shown on the trip page.')).toBeInTheDocument()
    expect(await save.requests[0]!.json()).toMatchObject({ startsNightBefore: true })
  })
})
