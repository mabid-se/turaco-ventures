import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import type { Role } from '@/lib/auth'
import type { components } from '@/lib/api/generated/schema'
import { NO_EXPENSE_FILTERS } from '@/lib/expenses'
import type { TripRunTab } from '@/lib/trip-run-tabs'
import { allCategoriesHandler, expenseListHandler, USMAN_ID } from '@/test/handlers/expenses'
import { paymentListHandler } from '@/test/handlers/payments'
import {
  apiFailure,
  archiveTripRunHandler,
  RUN_ID,
  tripRun,
  tripRunHandler,
  tripRunSummary,
  tripRunSummaryHandler,
  updateTripRunHandler,
} from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { rememberSave } from '@/test/remember-save'
import { holdAnswer, renderWithQuery } from '@/test/render'

import TripRunView from './TripRunView'
import { axeViolations } from '@/test/axe'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

type Run = components['schemas']['TripRunDto']
type Answer = (request: Request) => Response | Promise<Response>

const push = vi.fn()
beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => toast.dismiss())

type ShowRun = { run?: Run; role?: Role; userId?: string; answer?: Answer; summary?: Answer; tab?: TripRunTab }

function showRun({
  run = tripRun(),
  role = 'operations',
  userId = USMAN_ID,
  answer,
  summary: summaryAnswer,
  tab,
}: ShowRun = {}) {
  const get = tripRunHandler(answer ?? (() => HttpResponse.json(run)))
  const summary = tripRunSummaryHandler(summaryAnswer)
  const expenses = expenseListHandler()
  const payments = paymentListHandler()
  server.use(get.handler, summary.handler, expenses.handler, payments.handler, allCategoriesHandler().handler)
  const initial = tab && { tab, filters: NO_EXPENSE_FILTERS, paymentPage: 1 }
  renderWithQuery(
    <>
      <TripRunView id={RUN_ID} role={role} userId={userId} initial={initial} today="2026-12-10" />
      <Toaster />
    </>,
  )
  return { get, summary, expenses, payments }
}

const details = () => within(screen.getByRole('region', { name: 'Details' }))
const bodyOf = async (requests: Request[]) => (await requests.at(-1)!.clone().json()) as Record<string, unknown>

describe('TripRunView, the header and Details (spec M6-01 AC-7)', () => {
  it('shows the title, status, dates, customer and people', async () => {
    showRun()

    expect(await screen.findByRole('heading', { level: 1, name: 'Hunza and Skardu family trip' })).toBeInTheDocument()
    expect(screen.getByText('Ongoing')).toHaveAttribute('data-tone', 'warning')
    expect(screen.getByText('December 6th to 11th, 2026 · Farhan Malik · 6 people')).toBeInTheDocument()
    expect(screen.getByText('TR-2026-0004')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Trip runs' })).toHaveAttribute('href', '/admin/trip-runs')
  })

  it('lists the details, with links to the quotation and the trip', async () => {
    showRun({ run: tripRun({ trip: { id: 'trip-hunza', title: 'Hunza Valley', slug: 'hunza' } }) })

    await screen.findByRole('region', { name: 'Details' })
    expect(details().getByText('Has an account')).toBeInTheDocument()
    expect(details().getByRole('link', { name: 'QT-2026-0031' })).toHaveAttribute(
      'href',
      '/admin/quotations/QT-2026-0031',
    )
    expect(details().getByRole('link', { name: 'Hunza Valley' })).toHaveAttribute('href', '/admin/trips/hunza')
    expect(details().getByText('Jeep from Skardu booked for the Deosai day.')).toBeInTheDocument()
    expect(details().getByText('Usman Tariq on November 28th, 2026')).toBeInTheDocument()
  })

  it('says a run from scratch has no source, trip or notes', async () => {
    showRun({ run: tripRun({ quotation: null, customer: null, notes: null }) })

    await screen.findByRole('region', { name: 'Details' })
    expect(details().getByText('From scratch')).toBeInTheDocument()
    expect(details().queryByText('Has an account')).not.toBeInTheDocument()
    expect(details().getAllByText('None')).toHaveLength(2)
  })

  it('shows not found with a way back, and a load error with Try again', async () => {
    showRun({ answer: () => apiFailure(404, 'Trip run not found') })

    expect(await screen.findByRole('heading', { name: 'Trip run not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All trip runs' })).toHaveAttribute('href', '/admin/trip-runs')
  })

  it('offers Try again after a failure', async () => {
    let failing = true
    showRun({ answer: () => (failing ? HttpResponse.json({}, { status: 500 }) : HttpResponse.json(tripRun())) })

    expect(await screen.findByText('We could not load this trip run')).toBeInTheDocument()
    failing = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Hunza and Skardu family trip' })).toBeInTheDocument()
  })
})

describe('TripRunView, Edit (spec M6-01 AC-8)', () => {
  it('sends only the changed fields once, then updates the page with a toast', async () => {
    showRun()
    const update = updateTripRunHandler()
    rememberSave<Run>(update, (saved) => tripRunHandler(() => HttpResponse.json(saved)))

    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Edit trip run' }))
    const people = dialog.getByRole('textbox', { name: 'People' })
    await userEvent.clear(people)
    await userEvent.type(people, '7')
    await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Trip run updated')).toBeInTheDocument()
    expect(update.requests).toHaveLength(1)
    expect(await bodyOf(update.requests)).toEqual({ peopleCount: 7 })
    expect(screen.getByText('December 6th to 11th, 2026 · Farhan Malik · 7 people')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it("shows the API's field errors under their fields", async () => {
    showRun()
    server.use(
      updateTripRunHandler(() =>
        apiFailure(400, 'Check the marked fields.', [{ field: 'title', message: 'That title is too short' }]),
      ).handler,
    )

    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Edit trip run' }))
    await userEvent.type(dialog.getByRole('textbox', { name: 'Title' }), '!')
    await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))

    expect(await dialog.findByText('That title is too short')).toBeInTheDocument()
  })
})

describe('TripRunView, Change status (spec M6-01 AC-9)', () => {
  it('offers only the next steps of a planned run, and marks it ongoing without a confirm', async () => {
    showRun({ run: tripRun({ status: 'planned' }) })
    const update = updateTripRunHandler()
    server.use(update.handler)

    await userEvent.click(await screen.findByRole('button', { name: 'Change status' }))
    const steps = (await screen.findAllByRole('menuitem')).map((item) => item.textContent)
    expect(steps).toEqual(['Mark as ongoing', 'Cancel trip run'])
    await userEvent.click(screen.getByRole('menuitem', { name: 'Mark as ongoing' }))

    expect(await screen.findByText('The status is now Ongoing.')).toBeInTheDocument()
    expect(await bodyOf(update.requests)).toEqual({ status: 'ongoing' })
  })

  it('asks before completing, shows the busy state, then the API refusal in the dialog', async () => {
    showRun()
    const answer = holdAnswer()
    server.use(
      updateTripRunHandler(async () => {
        await answer.held
        return apiFailure(409, 'A trip run that is cancelled cannot become completed')
      }).handler,
    )

    await userEvent.click(await screen.findByRole('button', { name: 'Change status' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Mark as completed' }))
    const dialog = within(await screen.findByRole('alertdialog', { name: 'Mark this trip run as completed?' }))
    expect(
      dialog.getByText('Completed is final: the status cannot change again.', { exact: false }),
    ).toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: 'Mark as completed' }))

    expect(await dialog.findByRole('button', { name: 'Saving…' })).toBeDisabled()
    answer.release()
    expect(await dialog.findByText('A trip run that is cancelled cannot become completed')).toBeInTheDocument()
  })

  it('says a completed run is final and offers no steps', async () => {
    showRun({ run: tripRun({ status: 'completed' }) })

    expect(
      await screen.findByText('Completed and cancelled are final; the status cannot change again.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Change status' })).not.toBeInTheDocument()
  })
})

describe('TripRunView, Archive (spec M6-01 AC-10)', () => {
  it('archives after the confirm, then opens the list with a toast', async () => {
    showRun()
    const archive = archiveTripRunHandler()
    server.use(archive.handler)

    await userEvent.click(await screen.findByRole('button', { name: 'Archive' }))
    const dialog = within(await screen.findByRole('alertdialog', { name: 'Archive this trip run?' }))
    await userEvent.click(dialog.getByRole('button', { name: 'Archive trip run' }))

    await waitFor(() => expect(push).toHaveBeenCalledWith('/admin/trip-runs'))
    expect(await screen.findByText('Trip run archived')).toBeInTheDocument()
    expect(archive.requests).toHaveLength(1)
  })

  it('says why the archive failed, and keeps the dialog open', async () => {
    showRun()
    server.use(archiveTripRunHandler(() => HttpResponse.error()).handler)

    await userEvent.click(await screen.findByRole('button', { name: 'Archive' }))
    const dialog = within(await screen.findByRole('alertdialog', { name: 'Archive this trip run?' }))
    await userEvent.click(dialog.getByRole('button', { name: 'Archive trip run' }))

    expect(await dialog.findByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
    expect(push).not.toHaveBeenCalled()
  })
})

describe('TripRunView, read only (spec M6-01 AC-11)', () => {
  it.each(['admin', 'sales', 'accounts'] as const)(
    'shows %s the run without Edit, Change status or Archive',
    async (role) => {
      showRun({ role })

      expect(await screen.findByText('Read only')).toBeInTheDocument()
      for (const name of ['Edit', 'Change status', 'Archive']) {
        expect(screen.queryByRole('button', { name })).not.toBeInTheDocument()
      }
    },
  )
})

describe('TripRunView, the Overview tab (spec M6-02 AC-1, AC-9, AC-10)', () => {
  it.each(['super_admin', 'admin', 'operations', 'accounts'] as const)(
    'shows %s the tab row with Overview selected, beside the Details',
    async (role) => {
      showRun({ role })

      const tab = await screen.findByRole('tab', { name: 'Overview' })
      expect(screen.getByRole('tablist', { name: 'Trip run' })).toBeInTheDocument()
      expect(tab).toHaveAttribute('aria-selected', 'true')
      const panel = within(screen.getByRole('tabpanel', { name: 'Overview' }))
      expect(await panel.findByText('PKR 214,350')).toBeInTheDocument()
      expect(screen.getByRole('region', { name: 'Details' })).toBeInTheDocument()
    },
  )

  it('shows sales only the Payments tab, open at once, and asks for no summary (spec M6-05 AC-1)', async () => {
    const { summary, expenses } = showRun({ role: 'sales' })

    await screen.findByRole('region', { name: 'Details' })
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(['Payments'])
    expect(screen.getByRole('tab', { name: 'Payments' })).toHaveAttribute('aria-selected', 'true')
    const panel = within(screen.getByRole('tabpanel', { name: 'Payments' }))
    expect(await panel.findByText('RC-2026-0041', { selector: 'th' })).toBeInTheDocument()
    expect(summary.requests).toHaveLength(0)
    expect(expenses.requests).toHaveLength(0)
  })

  it("shows the API's message when operations is not assigned to the run", async () => {
    showRun({ summary: () => apiFailure(403, 'You are not assigned to this trip run') })

    expect(await screen.findByText('You are not assigned to this trip run')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Hunza and Skardu family trip' })).toBeInTheDocument()
  })

  it('shows not found when the run was archived meanwhile', async () => {
    showRun({ summary: () => apiFailure(404, 'Trip run not found') })

    expect(await screen.findByRole('heading', { name: 'Trip run not found' })).toBeInTheDocument()
  })

  it('keeps the header when the figures fail, and loads them on Try again', async () => {
    let failing = true
    showRun({ summary: () => (failing ? HttpResponse.error() : HttpResponse.json(tripRunSummary())) })

    expect(await screen.findByText('We could not load the figures')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Hunza and Skardu family trip' })).toBeInTheDocument()
    failing = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('PKR 214,350')).toBeInTheDocument()
  })

  it('asks for the figures again after an edit', async () => {
    const { summary } = showRun()
    server.use(updateTripRunHandler().handler)
    await screen.findByText('PKR 214,350')

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Edit trip run' }))
    await userEvent.type(dialog.getByRole('textbox', { name: 'Title' }), ' 2')
    await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))

    await screen.findByText('Trip run updated')
    await waitFor(() => expect(summary.requests).toHaveLength(2))
  })
})

describe('TripRunView, Add expense (spec M6-03 AC-1)', () => {
  it.each(['super_admin', 'accounts', 'operations'] as const)('offers %s "Add expense"', async (role) => {
    showRun({ role })

    expect(await screen.findByRole('link', { name: 'Add expense' })).toHaveAttribute(
      'href',
      '/admin/trip-runs/TR-2026-0004/expenses/new',
    )
  })

  it.each(['admin', 'sales'] as const)('offers %s no "Add expense"', async (role) => {
    showRun({ role })

    await screen.findByRole('heading', { level: 1, name: 'Hunza and Skardu family trip' })
    expect(screen.queryByRole('link', { name: 'Add expense' })).not.toBeInTheDocument()
  })

  it('hides it from operations once the Overview says the run is not theirs (Q2 A)', async () => {
    showRun({ summary: () => apiFailure(403, 'You are not assigned to this trip run') })

    expect(await screen.findByText('You are not assigned to this trip run')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Add expense' })).not.toBeInTheDocument()
  })
})

describe('TripRunView, the Expenses tab (spec M6-04 AC-1)', () => {
  beforeEach(() => window.history.replaceState(null, '', `/admin/trip-runs/${RUN_ID}`))

  it.each(['super_admin', 'admin', 'accounts'] as const)(
    'shows %s the Overview, Expenses and Payments tabs, and asks for no list until its tab opens (spec M6-05 AC-1)',
    async (role) => {
      const { expenses, payments } = showRun({ role })

      await screen.findByRole('tab', { name: 'Overview' })
      const tabs = screen.getAllByRole('tab').map((tab) => tab.textContent)
      expect(tabs).toEqual(['Overview', 'Expenses', 'Payments'])
      expect(expenses.requests).toHaveLength(0)
      expect(payments.requests).toHaveLength(0)
    },
  )

  it('shows operations no Payments tab, even from ?tab=payments (spec M6-05 AC-1)', async () => {
    const { payments } = showRun({ role: 'operations', tab: 'payments' })

    await screen.findByRole('tab', { name: 'Overview' })
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(['Overview', 'Expenses'])
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    expect(payments.requests).toHaveLength(0)
  })

  it('opens on Payments from ?tab=payments (spec M6-05 AC-1)', async () => {
    showRun({ role: 'admin', tab: 'payments' })

    expect(await screen.findByRole('tab', { name: 'Payments' })).toHaveAttribute('aria-selected', 'true')
    expect(await screen.findByText('RC-2026-0052', { selector: 'th' })).toBeInTheDocument()
  })

  it('opens Payments on a tap, with the tab in the URL (spec M6-05 AC-1)', async () => {
    showRun({ role: 'accounts' })

    await userEvent.click(await screen.findByRole('tab', { name: 'Payments' }))
    const panel = within(screen.getByRole('tabpanel', { name: 'Payments' }))
    expect(await panel.findByText('RC-2026-0052', { selector: 'th' })).toBeInTheDocument()
    expect(window.location.search).toBe('?tab=payments')
  })

  it('opens Expenses on a tap, with the tab in the URL, and goes back to the Overview', async () => {
    const { expenses } = showRun({ role: 'accounts' })

    await userEvent.click(await screen.findByRole('tab', { name: 'Expenses' }))
    expect(screen.getByRole('tab', { name: 'Expenses' })).toHaveAttribute('aria-selected', 'true')
    const panel = within(screen.getByRole('tabpanel', { name: 'Expenses' }))
    expect(await panel.findByText('Diesel, Skardu')).toBeInTheDocument()
    expect(window.location.search).toBe('?tab=expenses')
    expect(expenses.requests).toHaveLength(1)

    await userEvent.click(screen.getByRole('tab', { name: 'Overview' }))
    expect(await screen.findByRole('tabpanel', { name: 'Overview' })).toBeInTheDocument()
    expect(window.location.search).toBe('')
  })

  it('opens on Expenses from ?tab=expenses and keeps each filter in the URL', async () => {
    showRun({ role: 'accounts', tab: 'expenses' })

    expect(await screen.findByText('Diesel, Skardu')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Paid by' }))
    await userEvent.click(within(await screen.findByRole('listbox', { name: 'Payment methods' })).getByText('Cash'))

    await waitFor(() => expect(window.location.search).toBe('?tab=expenses&method=cash'))
  })

  it('moves between the tabs with the arrow keys', async () => {
    showRun({ role: 'admin' })

    const overview = await screen.findByRole('tab', { name: 'Overview' })
    overview.focus()
    await userEvent.keyboard('{ArrowRight}')

    expect(screen.getByRole('tab', { name: 'Expenses' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: 'Expenses' })).toHaveAttribute('aria-selected', 'true')
  })
})

describe('TripRunView, the staff on the run (spec M6-09)', () => {
  /** Usman (operations) is not on this run: Nadia and Sara are. */
  const notHis = () => tripRun({ staff: tripRun().staff.filter((person) => person.id !== USMAN_ID) })

  it('shows the Staff card beside Details (AC-1)', async () => {
    showRun()

    const staff = await screen.findByRole('region', { name: 'Staff' })
    expect(within(staff).getByText('Nadia Hussain')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Details' })).toBeInTheDocument()
  })

  it('offers Change staff to the super admin on any run (AC-2)', async () => {
    showRun({ role: 'super_admin', userId: 'ayesha', run: tripRun({ staff: [] }) })

    expect(await screen.findByRole('button', { name: 'Change staff' })).toBeInTheDocument()
  })

  it('offers Change staff to operations on the run (AC-2)', async () => {
    showRun()

    expect(await screen.findByRole('button', { name: 'Change staff' })).toBeInTheDocument()
  })

  it.each(['admin', 'sales', 'accounts'] as const)('offers %s no Change staff (AC-2)', async (role) => {
    showRun({ role })

    await screen.findByRole('region', { name: 'Staff' })
    expect(screen.queryByRole('button', { name: 'Change staff' })).not.toBeInTheDocument()
  })

  it('gives operations not on the run no Change staff and no Add expense (AC-2, AC-8)', async () => {
    showRun({ run: notHis() })

    await screen.findByRole('region', { name: 'Staff' })
    expect(screen.queryByRole('button', { name: 'Change staff' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Add expense' })).not.toBeInTheDocument()
  })

  it('still offers the super admin Add expense on a run nobody is on (AC-8)', async () => {
    showRun({ role: 'super_admin', userId: 'ayesha', run: tripRun({ staff: [] }) })

    expect(await screen.findByRole('link', { name: 'Add expense' })).toBeInTheDocument()
  })
})

describe('TripRunView accessibility (spec M7-01 AC-1, AC-7, AC-11)', () => {
  it('has no problems axe can find', async () => {
    showRun()
    await screen.findByRole('heading', { level: 1, name: 'Hunza and Skardu family trip' })

    expect(await axeViolations(document.body)).toEqual([])
  })
})
