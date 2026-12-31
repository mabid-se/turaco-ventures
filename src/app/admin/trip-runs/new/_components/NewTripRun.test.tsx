import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { NARAN_TRIP, tripDetailHandler, tripListHandler } from '@/test/handlers/admin-trips'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'
import {
  ACCEPTED_QUOTATION_ID,
  acceptedQuotationHandler,
  acceptedQuotationsHandler,
} from '@/test/handlers/accepted-quotations'
import { apiFailure, createTripRunHandler, NEW_RUN_ID, tripRun } from '@/test/handlers/trip-runs'

import NewTripRun from './NewTripRun'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

type Answer = (request: Request) => Response | Promise<Response>

const push = vi.fn()
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T05:00:00Z'))
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push } as unknown as ReturnType<typeof useRouter>)
  server.use(
    acceptedQuotationsHandler().handler,
    acceptedQuotationHandler().handler,
    tripListHandler().handler,
    tripDetailHandler().handler,
  )
})
afterEach(() => {
  vi.useRealTimers()
  toast.dismiss()
})

function showForm(answer?: Answer) {
  const create = createTripRunHandler(answer)
  server.use(create.handler)
  renderWithQuery(
    <>
      <NewTripRun />
      <Toaster />
    </>,
  )
  return create
}

const form = () => within(screen.getByRole('form', { name: 'New trip run' }))
const field = (name: string | RegExp) => form().getByRole('textbox', { name })
const bodyOf = async (requests: Request[]) => (await requests.at(-1)!.clone().json()) as Record<string, unknown>

async function pickDate(label: string, day: RegExp) {
  await userEvent.click(form().getByRole('button', { name: label }))
  const calendar = await screen.findByRole('dialog', { name: `Choose the ${label.toLowerCase()}` })
  await userEvent.click(within(calendar).getByRole('button', { name: day }))
}

async function pickOption(label: string, option: string | RegExp) {
  await userEvent.click(form().getByRole('combobox', { name: label }))
  await userEvent.click(await screen.findByRole('option', { name: option }))
}

async function fillFromScratch() {
  await userEvent.click(form().getByRole('radio', { name: /From scratch/ }))
  await userEvent.type(field('Title'), 'Malam Jabba team retreat')
  await pickDate('Start date', /December 15th, 2026/)
  await pickDate('End date', /December 17th, 2026/)
  await userEvent.type(field('Customer or group name'), 'Systems Ltd, HR team')
  await userEvent.type(field('People'), '22')
}

describe('NewTripRun, from scratch (spec M6-01 AC-4, AC-5)', () => {
  it('asks how the trip starts, with the three ways', () => {
    showForm()

    expect(screen.getByRole('heading', { level: 1, name: 'New trip run' })).toBeInTheDocument()
    const group = within(screen.getByRole('group', { name: 'How does this trip start?' }))
    expect(group.getAllByRole('radio').map((radio) => radio.getAttribute('value'))).toEqual([
      'quotation',
      'departure',
      'scratch',
    ])
    expect(group.getByRole('radio', { name: /An accepted quotation/ })).toBeChecked()
  })

  it('names the missing fields and sends nothing', async () => {
    const create = showForm()

    await userEvent.click(form().getByRole('radio', { name: /From scratch/ }))
    await userEvent.click(form().getByRole('button', { name: 'Create trip run' }))

    expect(await form().findByText('Enter at least 3 characters')).toBeInTheDocument()
    expect(form().getByText('Choose the start date')).toBeInTheDocument()
    expect(form().getByText('Enter the customer or group name')).toBeInTheDocument()
    expect(create.requests).toHaveLength(0)
  })

  it('creates the run once, shows Creating, then opens its page with the toast', async () => {
    const answer = holdAnswer()
    const create = showForm(async () => {
      await answer.held
      return HttpResponse.json(tripRun({ id: NEW_RUN_ID, number: 'TR-2026-0006', status: 'planned' }), { status: 201 })
    })
    await fillFromScratch()

    await userEvent.click(form().getByRole('button', { name: 'Create trip run' }))
    expect(await form().findByRole('button', { name: 'Creating…' })).toBeDisabled()
    answer.release()

    await waitFor(() => expect(push).toHaveBeenCalledWith('/admin/trip-runs/TR-2026-0006'))
    expect(await screen.findByText('Trip run created')).toBeInTheDocument()
    expect(create.requests).toHaveLength(1)
    expect(await bodyOf(create.requests)).toEqual({
      title: 'Malam Jabba team retreat',
      startDate: '2026-12-15',
      endDate: '2026-12-17',
      customerName: 'Systems Ltd, HR team',
      peopleCount: 22,
    })
  })

  it("shows the API's field errors under their fields", async () => {
    showForm(() => apiFailure(400, 'Check the marked fields.', [{ field: 'customerName', message: 'Too short' }]))
    await fillFromScratch()

    await userEvent.click(form().getByRole('button', { name: 'Create trip run' }))

    expect(await form().findByText('Too short')).toBeInTheDocument()
    expect(push).not.toHaveBeenCalled()
  })
})

describe('NewTripRun, from a quotation (spec M6-01 AC-4, AC-6, Q1 A, Q3 A)', () => {
  it('fills the details from the quotation and its trip, and sends its id', async () => {
    const create = showForm()

    await pickOption('Accepted quotation', /QT-2026-0034/)

    await waitFor(() => expect(field('Title')).toHaveValue(NARAN_TRIP.title))
    expect(form().getByText(/Filled from QT-2026-0034/)).toBeInTheDocument()
    expect(form().getByRole('button', { name: 'Start date' })).toHaveTextContent('May 6th, 2027')
    expect(form().getByRole('button', { name: 'End date' })).toHaveTextContent('May 8th, 2027')
    expect(field('Customer name')).toHaveValue('Sana Malik')
    expect(field('People')).toHaveValue('3')
    await userEvent.clear(field('People'))
    await userEvent.type(field('People'), '4')
    await userEvent.click(form().getByRole('button', { name: 'Create trip run' }))

    await waitFor(() => expect(create.requests).toHaveLength(1))
    expect(await bodyOf(create.requests)).toEqual({
      title: NARAN_TRIP.title,
      startDate: '2027-05-06',
      endDate: '2027-05-08',
      customerName: 'Sana Malik',
      peopleCount: 4,
      quotationId: ACCEPTED_QUOTATION_ID,
    })
  })

  it('shows the 409 under the picker, without a link to the other run', async () => {
    showForm(() => apiFailure(409, 'This quotation already has a trip run'))

    await pickOption('Accepted quotation', /QT-2026-0034/)
    await waitFor(() => expect(field('Title')).toHaveValue(NARAN_TRIP.title))
    await userEvent.click(form().getByRole('button', { name: 'Create trip run' }))

    const picker = form().getByRole('combobox', { name: 'Accepted quotation' })
    await waitFor(() => expect(picker).toHaveAccessibleDescription('This quotation already has a trip run'))
    expect(form().queryByRole('link', { name: 'Open it' })).not.toBeInTheDocument()
  })
})

describe('NewTripRun, from a departure (spec M6-01 AC-4, Q2 A)', () => {
  it('picks the trip, then one of its scheduled dates, and fills the title, dates and seats taken', async () => {
    const create = showForm()

    await userEvent.click(form().getByRole('radio', { name: /A departure/ }))
    await pickOption('Trip', NARAN_TRIP.title)
    await userEvent.click(await form().findByRole('combobox', { name: 'Departure' }))
    const dates = (await screen.findAllByRole('option')).map((option) => option.textContent)
    expect(dates).toEqual(['May 6th, 2027 · 23 seats taken', 'May 13th, 2027 · 4 seats taken'])
    await userEvent.click(screen.getByRole('option', { name: 'May 6th, 2027 · 23 seats taken' }))

    await waitFor(() => expect(field('Title')).toHaveValue(NARAN_TRIP.title))
    expect(field('People')).toHaveValue('23')
    await userEvent.type(field('Group name'), 'Beaconhouse, Class 8')
    await userEvent.click(form().getByRole('button', { name: 'Create trip run' }))

    await waitFor(() => expect(create.requests).toHaveLength(1))
    expect(await bodyOf(create.requests)).toMatchObject({
      startDate: '2027-05-06',
      endDate: '2027-05-08',
      customerName: 'Beaconhouse, Class 8',
      peopleCount: 23,
      departureId: 'd-next',
    })
  })
})
