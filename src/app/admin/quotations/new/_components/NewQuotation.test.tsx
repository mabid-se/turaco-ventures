import { Toaster } from '@/app/_components/ui/sonner'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import { NARAN_TRIP } from '@/test/handlers/admin-trips'
import { PRADO } from '@/test/handlers/admin-vehicles'
import { LEAD_ID, leadHandler } from '@/test/handlers/lead-detail'
import {
  builderHandlers,
  createQuotationHandler,
  draftQuotation,
  NEW_QUOTATION_ID,
  quotationLead,
  tripPlan,
} from '@/test/handlers/quotations'
import { apiError } from '@/test/handlers/staff-invites'
import { holdAnswer, renderWithQuery } from '@/test/render'

import NewQuotation from './NewQuotation'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const push = vi.fn()

beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ push, replace: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => toast.dismiss())

function showNew({
  role = 'admin' as Role,
  ...overrides
}: Parameters<typeof builderHandlers>[0] & { role?: Role } = {}) {
  const calls = builderHandlers(overrides)
  calls.use()
  renderWithQuery(
    <>
      <NewQuotation leadId={LEAD_ID} role={role} />
      <Toaster />
    </>,
  )
  return calls
}

const step = (name: string) => screen.getByRole('button', { name: new RegExp(`^\\d ${name}`) })
const createButton = () => screen.getByRole('button', { name: 'Create quotation' })
const bodyOf = async (request: Request) => (await request.clone().json()) as Record<string, unknown>

describe('NewQuotation, filled in from the lead (spec M4-03 AC-2)', () => {
  it('shows the lead summary and fills the type, start date and services, with nights and days from the lead', async () => {
    showNew()

    expect(await screen.findByRole('heading', { level: 1, name: 'New quotation' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'TV 2611.58 Hamza Iqbal' })).toHaveAttribute(
      'href',
      `/admin/leads/${LEAD_ID}`,
    )
    expect(screen.getByText('The lead asked for')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Trip' })).toBeChecked()
    expect(screen.getByRole('button', { name: 'Travel start' })).toHaveTextContent('May 6th, 2027')

    await userEvent.click(step('Services'))
    const services = screen.getByRole('region', { name: 'Services' })
    expect(await within(services).findByRole('combobox', { name: 'Trip' })).toHaveTextContent(NARAN_TRIP.title)
    await userEvent.click(await within(services).findByRole('button', { name: /^Karim Hotel Skardu · Deluxe double/ }))
    expect(screen.getByRole('spinbutton', { name: 'Rooms' })).toHaveValue(2)
    expect(screen.getByRole('spinbutton', { name: 'Nights' })).toHaveValue(4)
    await userEvent.click(await within(services).findByRole('button', { name: new RegExp(`^${PRADO.name}`) }))
    expect(screen.getByRole('spinbutton', { name: 'Days' })).toHaveValue(5)
  })

  it('turns a general request into Custom', async () => {
    showNew({
      lead: leadHandler(() =>
        HttpResponse.json(quotationLead({ requestType: 'general', trip: null, departure: null, items: [] })),
      ),
    })

    expect(await screen.findByRole('radio', { name: 'Custom' })).toBeChecked()
  })

  it('goes back to the lead page with Cancel (Assumptions)', async () => {
    showNew()

    expect(await screen.findByRole('link', { name: 'Cancel' })).toHaveAttribute('href', `/admin/leads/${LEAD_ID}`)
  })

  it('says when the lead is not found, with Back to leads', async () => {
    showNew({ lead: leadHandler(() => apiError(404, 'Lead not found')) })

    expect(await screen.findByRole('heading', { name: 'Lead not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to leads' })).toHaveAttribute('href', '/admin/leads')
  })
})

describe('NewQuotation, Create quotation (spec M4-03 AC-9, Error behavior)', () => {
  it('sends one request with the lead, details and services, busy while it runs, then opens the draft', async () => {
    const held = holdAnswer()
    const create = createQuotationHandler(async () => {
      await held.held
      return HttpResponse.json(draftQuotation({ id: NEW_QUOTATION_ID, number: 'QT-2026-0015' }), { status: 201 })
    })
    showNew({ create })
    await screen.findByRole('heading', { name: 'New quotation' })

    await userEvent.click(createButton())

    await waitFor(() => expect(create.requests).toHaveLength(1))
    expect(screen.getByRole('button', { name: 'Creating' })).toBeDisabled()
    expect(await bodyOf(create.requests[0]!)).toEqual({
      leadId: LEAD_ID,
      type: 'trip',
      travelStartDate: '2027-05-06',
      discount: 0,
      // Spec M9-10 Q4 A: the lead's people; no other plan field while nothing is written (AC-1).
      adults: 2,
      children: 1,
      items: [
        { kind: 'trip', tripId: NARAN_TRIP.id, departureId: 'd-next', adults: 2, children: 1 },
        { kind: 'hotel', roomTypeId: 'rt-deluxe', rooms: 2, nights: 4 },
        { kind: 'vehicle', vehicleId: PRADO.id, vehicles: 1, days: 5 },
      ],
    })
    held.release()

    expect(await screen.findByText('Quotation QT-2026-0015 created')).toBeInTheDocument()
    expect(screen.getByText('TV 2611.58 is now Quoted.')).toBeInTheDocument()
    expect(push).toHaveBeenCalledWith(`/admin/quotations/${NEW_QUOTATION_ID}`)
    expect(create.requests).toHaveLength(1)
  })

  it('sends the plan with the quotation in one request (spec M9-10 AC-1, AC-2)', async () => {
    const calls = showNew()
    await userEvent.click(await screen.findByRole('button', { name: /^\d Plan/ }))
    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: /^Start from a trip/ })).toHaveTextContent(NARAN_TRIP.title),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Copy the trip' }))
    await screen.findByText(/^Copied from/)

    await userEvent.click(createButton())

    await waitFor(() => expect(calls.create.requests).toHaveLength(1))
    expect(await bodyOf(calls.create.requests[0]!)).toMatchObject({ ...tripPlan, adults: 2, children: 1 })
  })

  it('says nothing of Quoted when the lead had moved on already', async () => {
    showNew({ lead: leadHandler(() => HttpResponse.json(quotationLead({ status: 'quoted' }))) })
    await screen.findByRole('heading', { name: 'New quotation' })

    await userEvent.click(createButton())

    expect(await screen.findByText('Quotation QT-2026-0015 created')).toBeInTheDocument()
    expect(screen.queryByText(/is now Quoted/)).not.toBeInTheDocument()
  })

  it('asks for the choices of an unfinished service before sending anything', async () => {
    const calls = showNew()
    await userEvent.click(await screen.findByRole('button', { name: /^\d Services/ }))
    await userEvent.click(
      within(screen.getByRole('group', { name: 'Add a service' })).getByRole('button', { name: 'Hotel' }),
    )

    await userEvent.click(createButton())

    expect(await screen.findByText('Choose a hotel')).toBeInTheDocument()
    expect(screen.getByText('Please check the marked fields.')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Hotel' })).toHaveFocus()
    expect(calls.create.requests).toHaveLength(0)
  })

  it("shows the API's message under its field, opening its service, and focuses it", async () => {
    const create = createQuotationHandler(() =>
      apiError(400, 'Validation failed', [{ field: 'items.1.roomTypeId', message: 'Choose an active room type' }]),
    )
    showNew({ create })
    await screen.findByRole('heading', { name: 'New quotation' })

    await userEvent.click(createButton())

    expect(await screen.findByText('Choose an active room type')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Room type' })).toHaveFocus()
    expect(screen.getByText('Please check the marked fields.')).toBeInTheDocument()
  })

  it('keeps the form when the save fails', async () => {
    showNew({ create: createQuotationHandler(() => HttpResponse.error()) })
    await screen.findByRole('heading', { name: 'New quotation' })

    await userEvent.click(createButton())

    expect(await screen.findByText('We could not save the quotation')).toBeInTheDocument()
    expect(screen.getByText('Your changes are still here. Check your connection and try again.')).toBeInTheDocument()
    expect(createButton()).toBeEnabled()
    expect(push).not.toHaveBeenCalled()
  })
})
