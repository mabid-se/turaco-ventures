import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import EditQuotation from '@/app/admin/quotations/[id]/_components/EditQuotation'
import NewQuotation from '@/app/admin/quotations/new/_components/NewQuotation'
import { NARAN_TRIP } from '@/test/handlers/admin-trips'
import { LEAD_ID } from '@/test/handlers/lead-detail'
import {
  builderHandlers,
  createQuotationHandler,
  draftQuotation,
  QUOTATION_ID,
  quotationHandler,
  savedPlan,
  tripPlan,
  tripPlanHandler,
} from '@/test/handlers/quotations'
import { apiError } from '@/test/handlers/staff-invites'
import { holdAnswer, renderWithQuery } from '@/test/render'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }))

type Overrides = Parameters<typeof builderHandlers>[0]
const planButton = () => screen.findByRole('button', { name: /^\d Plan/ })

async function openNewPlan(overrides: Overrides = {}) {
  const calls = builderHandlers(overrides)
  calls.use()
  renderWithQuery(<NewQuotation leadId={LEAD_ID} role="admin" />)
  await userEvent.click(await planButton())
  return calls
}

async function openSavedPlan(overrides: Overrides = {}) {
  const calls = builderHandlers({
    quotation: quotationHandler(() => HttpResponse.json(draftQuotation(savedPlan))),
    ...overrides,
  })
  calls.use()
  renderWithQuery(<EditQuotation id={QUOTATION_ID} role="admin" />)
  await userEvent.click(await planButton())
  return calls
}

const box = (name: string) => screen.getByRole('textbox', { name })
const plan = () => screen.getByRole('region', { name: 'Plan' })
const days = () => within(screen.getByRole('list', { name: 'Days of the plan' }))
const dayButtons = () => days().getAllByRole('button', { name: /^Day \d/ })
const dayNames = () => dayButtons().map((button) => button.textContent!.trim())
const press = (name: string | RegExp) => userEvent.click(within(plan()).getByRole('button', { name }))
const copyTrip = async () => {
  await waitFor(() => expect(screen.getByRole('combobox', { name: /^Start from a trip/ })).toHaveTextContent('Naran'))
  await press('Copy the trip')
}

describe('Plan, the fields (spec M9-10 AC-1, Q2 A to Q4 A)', () => {
  it("starts empty but for the lead's people, with the trip of Services ready to copy", async () => {
    const calls = await openNewPlan()

    expect(await planButton()).toHaveTextContent('No plan yet')
    expect(box('Title (optional)')).toHaveValue('')
    expect(box('Departure city (optional)')).toHaveValue('')
    expect(screen.getByRole('spinbutton', { name: 'Adults (optional)' })).toHaveValue(2)
    expect(screen.getByRole('spinbutton', { name: 'Children (optional)' })).toHaveValue(1)
    expect(screen.getByText('No days yet. Copy a trip, or add the days yourself.')).toBeInTheDocument()
    expect(screen.getByText(/^0 of 40 lines in the two lists/)).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: /^Start from a trip/ })).toHaveTextContent(NARAN_TRIP.title),
    )
    expect(calls.plan.requests).toHaveLength(0)
  })

  it('leads from Services to the plan, and on to the discount', async () => {
    await openNewPlan()
    await userEvent.click(screen.getByRole('button', { name: /^\d Services/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Next: plan' }))

    expect(plan()).toBeInTheDocument()
    await press('Next: discount and notes')
    expect(screen.getByRole('heading', { level: 2, name: 'Discount and notes' })).toBeInTheDocument()
  })
})

describe('Plan, "Start from a trip" (spec M9-10 AC-2, AC-3, Error behavior)', () => {
  it('fills the form with a copy, busy meanwhile, and changes no people, services or saved data', async () => {
    const held = holdAnswer()
    const calls = await openNewPlan({
      plan: tripPlanHandler(async () => {
        await held.held
        return HttpResponse.json(tripPlan)
      }),
    })

    await copyTrip()

    expect(await screen.findByRole('button', { name: 'Copying' })).toBeDisabled()
    expect(box('Title (optional)')).toBeEnabled()
    held.release()
    expect(await screen.findByText(/^Copied from Naran, Kaghan & Babusar Top\./)).toBeInTheDocument()
    expect(new URL(calls.plan.requests[0]!.url).pathname).toBe(`/api/v1/admin/trips/${NARAN_TRIP.id}/quotation-plan`)
    expect(box('Title (optional)')).toHaveValue(tripPlan.title)
    expect(box('Departure city (optional)')).toHaveValue('Lahore')
    expect(screen.getByRole('switch', { name: 'Starts the night before (Day 0)' })).toBeChecked()
    expect(dayNames()).toEqual([
      'Day 0 Leave Lahore',
      'Day 1 Lahore to Naran Night in Naran · Breakfast and dinner · About 12 hours',
    ])
    expect(screen.getByDisplayValue('Breakfast and dinner')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Boat rides')).toBeInTheDocument()
    expect(screen.getByRole('spinbutton', { name: 'Adults (optional)' })).toHaveValue(2)
    expect(await planButton()).toHaveTextContent('2 days · 2 lines')
    expect(calls.create.requests).toHaveLength(0)
  })

  it('asks before it replaces a plan: Cancel keeps everything, the other button replaces it', async () => {
    const calls = await openSavedPlan()

    await copyTrip()
    const dialog = () => screen.getByRole('alertdialog', { name: 'Replace the plan?' })
    expect(dialog()).toHaveTextContent('by a copy of Naran, Kaghan & Babusar Top')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Cancel' }))
    expect(box('Title (optional)')).toHaveValue(savedPlan.title!)
    expect(calls.plan.requests).toHaveLength(0)

    await copyTrip()
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Replace the plan' }))

    await waitFor(() => expect(box('Title (optional)')).toHaveValue(tripPlan.title))
    expect(dayNames()).toHaveLength(2)
    expect(screen.queryByDisplayValue('Lunch and snacks')).not.toBeInTheDocument()
  })

  it('asks when something was typed while the trip was loading', async () => {
    const held = holdAnswer()
    await openNewPlan({
      plan: tripPlanHandler(async () => {
        await held.held
        return HttpResponse.json(tripPlan)
      }),
    })
    await copyTrip()
    await userEvent.type(box('Title (optional)'), 'Mine')
    held.release()

    const dialog = await screen.findByRole('alertdialog', { name: 'Replace the plan?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    expect(box('Title (optional)')).toHaveValue('Mine')
    expect(screen.getByRole('button', { name: 'Copy the trip' })).toBeEnabled()
  })

  it('says when the trip is not found and leaves the plan as it was', async () => {
    await openNewPlan({ plan: tripPlanHandler(() => apiError(404, 'Trip not found')) })
    await userEvent.type(box('Departure city (optional)'), 'Multan')
    await copyTrip()
    await userEvent.click(screen.getByRole('button', { name: 'Replace the plan' }))

    expect(await screen.findByText('Trip not found')).toBeInTheDocument()
    expect(box('Departure city (optional)')).toHaveValue('Multan')
  })

  it("offers Try again when the trip's plan cannot load", async () => {
    let failing = true
    await openNewPlan({
      plan: tripPlanHandler(() => (failing ? apiError(500, 'Down') : HttpResponse.json(tripPlan))),
    })
    await copyTrip()
    expect(await screen.findByText("We could not load this trip's plan")).toBeInTheDocument()
    failing = false
    await press('Try again')

    expect(await screen.findByText(/^Copied from/)).toBeInTheDocument()
    expect(screen.queryByText("We could not load this trip's plan")).not.toBeInTheDocument()
  })
})

describe('Plan, the days (spec M9-10 AC-4)', () => {
  it('adds and edits a day, open, one at a time', async () => {
    await openSavedPlan()

    await press('Add a day')

    expect(dayNames()[2]).toBe('Day 3 No title')
    expect(dayButtons().map((button) => button.getAttribute('aria-expanded'))).toEqual(['false', 'false', 'true'])
    await userEvent.type(days().getByRole('textbox', { name: /^Title/ }), 'Shogran to Islamabad')
    await userEvent.type(days().getByRole('textbox', { name: 'Details (optional)' }), 'Home.')
    await userEvent.click(days().getByRole('checkbox', { name: 'Lunch' }))
    await userEvent.type(days().getByRole('textbox', { name: 'Night in (optional)' }), 'Islamabad')
    await userEvent.type(days().getByRole('textbox', { name: 'Travel time (optional)' }), '8 hours')
    expect(dayNames()[2]).toBe('Day 3 Shogran to Islamabad Night in Islamabad · Lunch · 8 hours')
    await userEvent.click(dayButtons()[0]!)
    expect(days().getAllByRole('textbox', { name: /^Title/ })).toHaveLength(1)
    expect(days().getByRole('textbox', { name: /^Title/ })).toHaveValue('Islamabad to Naran')
  })

  it('moves and deletes a day and numbers them again, from Day 0 with the switch on', async () => {
    await openSavedPlan()
    const names = () => dayNames().map((name) => name.replace(/ Night in.*/, ''))

    await userEvent.click(dayButtons()[0]!)
    expect(days().getByRole('button', { name: 'Move up' })).toBeDisabled()
    await userEvent.click(days().getByRole('button', { name: 'Move down' }))
    expect(names()).toEqual(['Day 1 Naran to Shogran', 'Day 2 Islamabad to Naran'])
    expect(days().getByRole('textbox', { name: /^Title/ })).toHaveValue('Islamabad to Naran')
    expect(days().getByRole('button', { name: 'Move down' })).toBeDisabled()

    await userEvent.click(screen.getByRole('switch', { name: 'Starts the night before (Day 0)' }))
    expect(names()).toEqual(['Day 0 Naran to Shogran', 'Day 1 Islamabad to Naran'])

    await userEvent.click(days().getByRole('button', { name: 'Delete day' }))
    expect(names()).toEqual(['Day 0 Naran to Shogran'])
    expect(screen.getByText('1 of 31 days')).toBeInTheDocument()
  })

  it('stops at 31 days and 40 lines', async () => {
    const full = {
      days: Array.from({ length: 31 }, () => savedPlan.days[1]!),
      inclusions: Array.from({ length: 40 }, () => ({ kind: 'included' as const, text: 'Tea' })),
    }
    await openSavedPlan({ quotation: quotationHandler(() => HttpResponse.json(draftQuotation(full))) })

    expect(screen.getByRole('button', { name: 'Add a day' })).toBeDisabled()
    for (const button of screen.getAllByRole('button', { name: 'Add a line' })) expect(button).toBeDisabled()
  })
})

describe('Plan, marked fields (spec M9-10 AC-7)', () => {
  it('opens the plan and the day that breaks a rule, with the message, and focuses the field', async () => {
    const calls = await openSavedPlan()
    await userEvent.click(dayButtons()[1]!)
    await userEvent.clear(days().getByRole('textbox', { name: /^Title/ }))
    await userEvent.click(dayButtons()[0]!)
    await userEvent.click(screen.getByRole('button', { name: /^\d Details/ }))

    await userEvent.click(screen.getByRole('button', { name: 'Save draft' }))

    expect(await screen.findByText("Enter the day's title")).toBeInTheDocument()
    expect(dayButtons()[1]).toHaveAttribute('aria-expanded', 'true')
    expect(days().getByRole('textbox', { name: /^Title/ })).toHaveFocus()
    expect(calls.update.requests).toHaveLength(0)
  })

  it('asks for the adults when children are given', async () => {
    await openNewPlan()
    await userEvent.clear(screen.getByRole('spinbutton', { name: 'Adults (optional)' }))

    await userEvent.click(screen.getByRole('button', { name: 'Create quotation' }))

    expect(await screen.findByText('Enter the adults too')).toBeInTheDocument()
    expect(screen.getByRole('spinbutton', { name: 'Adults (optional)' })).toHaveFocus()
  })

  it("puts the API's message under the line it names, past an empty line", async () => {
    await openNewPlan({
      create: createQuotationHandler(() =>
        apiError(400, 'Validation failed', [{ field: 'inclusions.0.text', message: 'Write this line again' }]),
      ),
    })
    const [included] = screen.getAllByRole('button', { name: 'Add a line' })
    await userEvent.click(included!)
    await userEvent.click(included!)
    await userEvent.type(box('Included (optional) 2'), 'Guide')
    await userEvent.click(screen.getByRole('button', { name: 'Create quotation' }))

    expect(await screen.findByText('Write this line again')).toBeInTheDocument()
    expect(box('Included (optional) 2')).toHaveAccessibleDescription('Write this line again')
    expect(box('Included (optional) 2')).toHaveFocus()
  })
})
