import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import Link from 'next/link'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { NARAN_TRIP, tripDetailHandler } from '@/test/handlers/admin-trips'
import { apiError } from '@/test/handlers/staff-invites'
import {
  createTripCostHandler,
  PREVIEW,
  previewTripCostHandler,
  SUMMER_2027,
  tripCostHandler,
  tripCostsHandler,
  updateTripCostHandler,
} from '@/test/handlers/trip-costs'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import TripCosts from './TripCosts'

const push = vi.hoisted(() => vi.fn())
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push }) }))

const PAGE = `/admin/trips/${NARAN_TRIP.slug}/costs`
beforeEach(() => {
  push.mockReset()
  window.history.replaceState(null, '', PAGE)
})
afterEach(() => {
  toast.dismiss()
  window.history.replaceState(null, '', '/')
})

type Setup = {
  preview?: Parameters<typeof previewTripCostHandler>[0]
  version?: Parameters<typeof tripCostHandler>[0]
}

function show(initialVersion: string | null, { preview, version }: Setup = {}) {
  const previews = previewTripCostHandler(preview)
  server.use(tripCostsHandler().handler, tripDetailHandler().handler, tripCostHandler(version).handler)
  server.use(previews.handler)
  renderWithQuery(
    <>
      <Link href="/admin/leads">Leads</Link>
      <TripCosts tripId={NARAN_TRIP.id} initialVersion={initialVersion} />
      <Toaster />
    </>,
  )
  return previews
}
const showNew = (setup?: Setup) => show('new', setup)
const showEdit = (setup?: Setup) => show(SUMMER_2027.id, setup)

const field = (name: string) => screen.getByRole('textbox', { name })
const line = (name: string) => within(screen.getByRole('group', { name }))
const results = () => within(screen.getByRole('region', { name: 'Results' }))
const save = () => userEvent.click(screen.getByRole('button', { name: 'Save version' }))
const retype = (input: HTMLElement, value: string) => fireEvent.change(input, { target: { value } })
const editTitle = () => screen.findByRole('heading', { level: 1, name: 'Edit version' })
const newTitle = () => screen.findByRole('heading', { level: 1, name: 'New version' })
const cards = () => screen.findByRole('list', { name: 'Cost versions' })

const lineMenu = async (name: string, item: string) => {
  await userEvent.click(line(name).getByRole('button', { name: `Move or remove ${name}` }))
  await userEvent.click(await screen.findByRole('menuitem', { name: item }))
}
const lineNames = () =>
  within(screen.getByRole('list', { name: 'Cost lines' }))
    .getAllByRole('listitem')
    .map((item) => within(item).getAllByRole('group')[0]!.getAttribute('aria-label'))

describe('a new version (spec M9-01 AC-3)', () => {
  it("opens from Add version, with the starting lines and the trip's cities", async () => {
    show(null)
    await userEvent.click(await screen.findByRole('button', { name: 'Add version' }))

    expect(await newTitle()).toHaveFocus()
    expect(window.location.search).toBe('?version=new')
    expect(field('Days')).toHaveValue('3')
    expect(field('Paying guests')).toHaveValue('')
    expect(lineNames()).toEqual(['Booking', 'Fuel', 'Tax and tolls', 'Food', 'Hotel', 'Jeeps', 'BBQ and bonfire'])
    expect(screen.getAllByRole('textbox', { name: 'City' }).map((city) => (city as HTMLInputElement).value)).toEqual([
      'Islamabad',
      'Lahore',
    ])
  })

  it('asks each line only for the fields of its type', async () => {
    showNew()
    await newTitle()

    const fieldsOf = (name: string) =>
      line(name)
        .getAllByRole('textbox')
        .slice(1)
        .map((input) => (input as HTMLInputElement).labels?.[0]?.textContent)
    expect(fieldsOf('Booking')).toEqual(['Price a day'])
    expect(fieldsOf('Fuel')).toEqual(['Total km'])
    expect(fieldsOf('Hotel')).toEqual(['Price a night', 'Nights'])
    expect(fieldsOf('Jeeps')).toEqual(['Price each', 'Number'])
    expect(line('Food').getByRole('checkbox', { name: 'Paying guests only' })).not.toBeChecked()
    expect(line('Jeeps').queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('adds, moves and removes lines', async () => {
    showNew()
    await newTitle()

    await userEvent.click(screen.getByRole('button', { name: 'Add line' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: /^One fixed amount/ }))
    const added = line('New line').getByRole('textbox', { name: 'Line name, One fixed amount' })
    await waitFor(() => expect(added).toHaveFocus())
    await userEvent.type(added, 'Guide')
    await lineMenu('Fuel', 'Move up')
    await lineMenu('Food', 'Remove')

    expect(lineNames()).toEqual(['Fuel', 'Booking', 'Tax and tolls', 'Hotel', 'Jeeps', 'BBQ and bonfire', 'Guide'])
  })

  it('adds and removes cities', async () => {
    showNew()
    await newTitle()

    await userEvent.click(screen.getByRole('button', { name: 'Remove Lahore' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add city' }))

    expect(screen.getAllByRole('textbox', { name: 'City' }).map((city) => (city as HTMLInputElement).value)).toEqual([
      'Islamabad',
      '',
    ])
  })

  it('shows no results and asks for no preview until every field is filled in', async () => {
    const previews = showNew()
    await newTitle()
    retype(field('Paying guests'), '21')

    expect(
      results().getByText('The cost, and the profit from each city, show here once every field is filled in.'),
    ).toBeInTheDocument()
    await act(() => new Promise((resolve) => setTimeout(resolve, 500)))
    expect(previews.requests).toHaveLength(0)
  })

  it('marks what is missing, puts the focus on the first field and saves nothing', async () => {
    const create = createTripCostHandler()
    server.use(create.handler)
    showNew()
    await newTitle()

    await save()

    expect(await screen.findByText('Check the marked fields. Nothing was saved.')).toBeInTheDocument()
    expect(field('Version name')).toHaveFocus()
    expect(field('Version name')).toHaveAccessibleDescription('Type a name')
    expect(line('Food').getByRole('textbox', { name: 'Price a day' })).toHaveAccessibleDescription(
      'Type whole rupees, 0 or more',
    )
    expect(create.requests).toHaveLength(0)
  })

  it('saves the whole version and goes back to the cards', async () => {
    const create = createTripCostHandler()
    server.use(create.handler)
    showNew()
    await newTitle()
    for (const name of ['Booking', 'Fuel', 'Tax and tolls', 'Food', 'Hotel', 'Jeeps']) await lineMenu(name, 'Remove')
    retype(field('Version name'), 'Winter 2027')
    retype(field('Paying guests'), '21')
    retype(field('Km a litre'), '5')
    retype(field('Petrol, a litre'), '265')
    retype(field('Price a person'), '1,850')

    await save()

    expect(await screen.findByText('Version saved')).toBeInTheDocument()
    expect(await cards()).toBeInTheDocument()
    expect(window.location.search).toBe('')
    expect(await create.requests[0]!.json()).toEqual({
      ...{ name: 'Winter 2027', days: 3, payingGuests: 21, staff: 0, vehicles: 1, kmPerLitre: 5, petrolPrice: 265 },
      lines: [{ type: 'per_person', label: 'BBQ and bonfire', price: 1850, payingGuestsOnly: false }],
      cities: [
        { city: 'Islamabad', extraKm: 0, extraAmount: 0, sellingPrice: null },
        { city: 'Lahore', extraKm: 0, extraAmount: 0, sellingPrice: null },
      ],
    })
  })
})

describe('the results while typing (spec M9-01 AC-4, AC-5)', () => {
  it('starts with the saved figures and asks for no preview', async () => {
    const previews = showEdit()
    await editTitle()

    expect(results().getByText('PKR 346,170')).toBeInTheDocument()
    expect(results().getByText('21 paying guests')).toBeInTheDocument()
    expect(results().getByText('PKR 48,280 extra, PKR 394,450 in total')).toBeInTheDocument()
    expect(line('Food').getByText('PKR 108,000')).toBeInTheDocument()
    expect(line('Food').getByText('PKR 1,500 x 24 people x 3 days')).toBeInTheDocument()
    expect(previews.requests).toHaveLength(0)
  })

  it('updates the totals, results and warnings once typing pauses', async () => {
    const lines = PREVIEW.lines.map((priced) => ({ ...priced, total: 111 }))
    const previews = showEdit({ preview: () => HttpResponse.json({ ...PREVIEW, lines }) })
    await editTitle()

    await userEvent.clear(field('Days'))
    await userEvent.type(field('Days'), '4')

    expect(await results().findByText('PKR 400,000')).toBeInTheDocument()
    expect(results().getByText('This version is for 4 days; the trip has 3')).toBeInTheDocument()
    expect(line('Food').getByText('PKR 111')).toBeInTheDocument()
    expect(previews.requests).toHaveLength(1)
    expect(await previews.requests[0]!.json()).toMatchObject({ tripId: NARAN_TRIP.id, days: 4 })
  })

  it('never lets an older answer replace a newer one', async () => {
    const { held, release } = holdAnswer()
    const answered: number[] = []
    showEdit({
      preview: async (request) => {
        const { days } = (await request.json()) as { days: number }
        if (days === 4) await held
        answered.push(days)
        return HttpResponse.json({ ...PREVIEW, totalCost: days * 1000 })
      },
    })
    await editTitle()

    retype(field('Days'), '4')
    await results().findByText('Updating the results')
    await act(() => new Promise((resolve) => setTimeout(resolve, 500)))
    retype(field('Days'), '5')
    expect(await results().findByText('PKR 5,000')).toBeInTheDocument()
    release()
    await waitFor(() => expect(answered).toEqual([5, 4]))

    expect(results().getByText('PKR 5,000')).toBeInTheDocument()
    expect(results().queryByText('PKR 4,000')).not.toBeInTheDocument()
  })

  it('keeps the last results when a field is unfinished, and says why', async () => {
    showEdit()
    await editTitle()

    retype(field('Days'), '')

    expect(await results().findByText('Fill in every field to update the results.')).toBeInTheDocument()
    expect(results().getByText('PKR 346,170')).toBeInTheDocument()
  })

  it('keeps the last results when the preview fails, with Try again', async () => {
    let fails = true
    showEdit({ preview: () => (fails ? apiError(500, 'x') : HttpResponse.json(PREVIEW)) })
    await editTitle()
    retype(field('Days'), '4')

    expect(await results().findByText('We could not update the results.')).toBeInTheDocument()
    expect(results().getByText('PKR 346,170')).toBeInTheDocument()
    fails = false
    await userEvent.click(results().getByRole('button', { name: 'Try again' }))
    expect(await results().findByText('PKR 400,000')).toBeInTheDocument()
  })

  it("shows the API's message under the field when it refuses a preview", async () => {
    showEdit({
      preview: () => apiError(400, 'Validation failed', [{ field: 'lines.0.price', message: 'Price is too high' }]),
    })
    await editTitle()
    retype(line('Booking').getByRole('textbox', { name: 'Price a day' }), '9,000,000')

    expect(await line('Booking').findByText('Price is too high')).toBeInTheDocument()
    expect(results().getByText('Fix the marked fields to update the results.')).toBeInTheDocument()
  })
})

describe('saving a version (spec M9-01 AC-6)', () => {
  it('sends only what changed and goes back to the cards', async () => {
    const update = updateTripCostHandler()
    server.use(update.handler)
    showEdit()
    await editTitle()
    retype(field('Days'), '4')

    await save()

    expect(await screen.findByText('Version saved')).toBeInTheDocument()
    expect(await cards()).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({ days: 4 })
  })

  it("keeps the form and shows the API's messages on a 400", async () => {
    server.use(
      updateTripCostHandler(() =>
        apiError(400, 'Validation failed', [{ field: 'cities.1.city', message: 'List each city once' }]),
      ).handler,
    )
    showEdit()
    await editTitle()
    retype(field('Days'), '4')

    await save()

    const lahore = screen.getAllByRole('textbox', { name: 'City' })[1]!
    await waitFor(() => expect(lahore).toHaveAccessibleDescription('List each city once'))
    expect(lahore).toHaveFocus()
    expect(field('Days')).toHaveValue('4')
  })

  it('keeps the form and says so when the save fails', async () => {
    server.use(updateTripCostHandler(() => apiError(500, 'x')).handler)
    showEdit()
    await editTitle()
    retype(field('Days'), '4')

    await save()

    expect(await screen.findByText('We could not save the version')).toBeInTheDocument()
    expect(field('Days')).toHaveValue('4')
  })

  it('shows "Version not found" with a way back', async () => {
    showEdit({ version: () => apiError(404, 'Cost version not found') })

    expect(await screen.findByRole('heading', { name: 'Version not found' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Back to costs' }))
    expect(await cards()).toBeInTheDocument()
  })
})

describe('Use this price in a version (spec M9-01 AC-8)', () => {
  it('is on while everything is saved, and off with the reason once something changes', async () => {
    showEdit()
    await editTitle()
    const button = () => results().getByRole('button', { name: /^Use this price, Islamabad/ })
    expect(button()).toBeEnabled()

    retype(field('Days'), '4')

    expect(button()).toBeDisabled()
    expect(button()).toHaveAccessibleDescription('Save your changes first.')
  })
})

describe('leaving a changed form (spec M9-01 AC-6)', () => {
  const question = () => screen.findByRole('alertdialog', { name: 'Leave without saving?' })
  const changeDays = async () => {
    showEdit()
    await editTitle()
    retype(field('Days'), '4')
  }

  it('leaves an unchanged form without a question', async () => {
    showEdit()
    await editTitle()
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(await cards()).toBeInTheDocument()
  })

  it('asks on Cancel; Keep editing keeps the values, Leave goes to the cards', async () => {
    await changeDays()

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await userEvent.click(within(await question()).getByRole('button', { name: 'Keep editing' }))
    expect(field('Days')).toHaveValue('4')
    await userEvent.click(screen.getByRole('button', { name: 'Costs' }))
    await userEvent.click(within(await question()).getByRole('button', { name: 'Leave' }))

    expect(await cards()).toBeInTheDocument()
  })

  it('asks before a link leaves the page', async () => {
    await changeDays()

    await userEvent.click(screen.getByRole('link', { name: 'Leads' }))
    expect(push).not.toHaveBeenCalled()
    await userEvent.click(within(await question()).getByRole('button', { name: 'Leave' }))

    expect(push).toHaveBeenCalledWith('/admin/leads')
  })

  it("asks on the browser's Back button and on closing the tab", async () => {
    show(null)
    await userEvent.click((await screen.findAllByRole('button', { name: 'Edit' }))[0]!)
    await editTitle()
    retype(field('Days'), '4')

    expect(fireEvent(window, new Event('beforeunload', { cancelable: true }))).toBe(false)
    act(() => window.history.back())
    // The dialog hides the page behind it, so the form is checked once it is closed.
    await userEvent.click(within(await question()).getByRole('button', { name: 'Keep editing' }))

    expect(field('Days')).toHaveValue('4')
    expect(window.location.search).toBe(`?version=${SUMMER_2027.id}`)
  })

  it("goes back to the cards with the browser's Back button when nothing changed", async () => {
    show(null)
    await userEvent.click((await screen.findAllByRole('button', { name: 'Edit' }))[0]!)
    await editTitle()

    act(() => window.history.back())

    expect(await cards()).toBeInTheDocument()
  })

  it('goes back to the cards in one press when a change was undone', async () => {
    show(null)
    await userEvent.click((await screen.findAllByRole('button', { name: 'Edit' }))[0]!)
    await editTitle()
    retype(field('Days'), '4')
    retype(field('Days'), '3')

    act(() => window.history.back())

    expect(await cards()).toBeInTheDocument()
  })
})
