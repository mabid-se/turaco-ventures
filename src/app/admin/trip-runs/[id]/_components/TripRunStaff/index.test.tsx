import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { useTripRun } from '@/hooks/use-trip-runs'
import type { components } from '@/lib/api/generated/schema'
import type { Role } from '@/lib/auth'
import { USMAN_ID } from '@/test/handlers/expenses'
import {
  apiFailure,
  KAMRAN,
  NADIA,
  replaceStaffHandler,
  RUN_ID,
  staffOptionsHandler,
  tripRun,
  tripRunHandler,
} from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { pageUrl } from '@/test/handlers/me'
import { rememberSave } from '@/test/remember-save'
import { holdAnswer, renderWithQuery } from '@/test/render'

import TripRunStaff from '.'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))

type Run = components['schemas']['TripRunDto']
type Answer = (request: Request) => Response | Promise<Response>

afterEach(() => toast.dismiss())

/** The card reads the run from the cache, as the run page does, so a save shows at once. */
const Page = ({ role, userId }: { role: Role; userId: string }) => {
  const run = useTripRun(RUN_ID)
  if (run.status !== 'ready') return null
  return <TripRunStaff run={run.run} role={role} userId={userId} />
}

type ShowStaff = { run?: Run; role?: Role; userId?: string; options?: Answer; save?: Answer }

function showStaff({ run = tripRun(), role = 'operations', userId = USMAN_ID, options, save }: ShowStaff = {}) {
  const staffOptions = staffOptionsHandler(options)
  const replace = replaceStaffHandler(save)
  // The options before the run: `/trip-runs/:id` would match `/trip-runs/staff-options` too.
  server.use(staffOptions.handler, tripRunHandler(() => HttpResponse.json(run)).handler)
  rememberSave<Run>(replace, (saved) => ({
    handler: http.get(pageUrl(`/api/v1/admin/trip-runs/${RUN_ID}`), () => HttpResponse.json(saved)),
  }))
  renderWithQuery(
    <>
      <Page role={role} userId={userId} />
      <Toaster />
    </>,
  )
  return { staffOptions, replace }
}

const card = () => within(screen.getByRole('region', { name: 'Staff' }))
/** Each listed person holds these words, in order (the initials beside them are hidden from screen readers). */
const expectPeople = (...names: (string | RegExp)[]) => {
  const items = card().getAllByRole('listitem')
  expect(items).toHaveLength(names.length)
  names.forEach((name, index) => expect(items[index]).toHaveTextContent(name))
}
const dialog = () => within(screen.getByRole('dialog', { name: 'Change staff' }))
const box = (name: string | RegExp) => dialog().getByRole('checkbox', { name })

async function openPicker() {
  await userEvent.click(await screen.findByRole('button', { name: 'Change staff' }))
  await dialog().findByRole('checkbox', { name: /Danish Butt/ })
}

describe('TripRunStaff, the card (spec M6-09 AC-1)', () => {
  it("lists the run's staff A to Z, marking an inactive person", async () => {
    showStaff()

    await screen.findByRole('region', { name: 'Staff' })
    expectPeople('Nadia Hussain', /Sara Malik\s*Inactive/, 'Usman Tariq')
    expect(card().getByText('Inactive')).toBeInTheDocument()
  })

  it('says when nobody is on the run', async () => {
    showStaff({ run: tripRun({ staff: [] }), role: 'super_admin' })

    expect(await screen.findByText('Nobody is on this run yet')).toBeInTheDocument()
  })
})

describe('TripRunStaff, the picker (spec M6-09 AC-3)', () => {
  it("lists the active operations people with the run's people ticked, and an inactive one still on it", async () => {
    showStaff()

    await openPicker()

    expect(box(/Danish Butt/)).not.toBeChecked()
    expect(box(/Kamran Shah/)).not.toBeChecked()
    expect(box(/Nadia Hussain/)).toBeChecked()
    expect(box(/Usman Tariq/)).toBeChecked()
    expect(box(/Sara Malik/)).toBeChecked()
    expect(dialog().getByText('Inactive: can stay, cannot be added again once removed')).toBeInTheDocument()
  })

  it('finds people by name', async () => {
    showStaff()
    await openPicker()

    await userEvent.type(dialog().getByRole('searchbox', { name: 'Search by name' }), 'kam')

    expect(
      dialog()
        .getAllByRole('checkbox')
        .map((item) => item.getAttribute('aria-label')),
    ).toEqual(['Kamran Shah'])
  })

  it('cannot tick an inactive person again once unticked', async () => {
    showStaff()
    await openPicker()

    await userEvent.click(box(/Sara Malik/))

    expect(box(/Sara Malik/)).not.toBeChecked()
    expect(box(/Sara Malik/)).toBeDisabled()
  })

  it('shows the error with Try again when the staff list fails', async () => {
    let failing = true
    showStaff({
      options: () => (failing ? new HttpResponse(null, { status: 500 }) : HttpResponse.json({ data: [KAMRAN] })),
    })
    await userEvent.click(await screen.findByRole('button', { name: 'Change staff' }))

    expect(await dialog().findByText('We could not load the staff list')).toBeInTheDocument()
    failing = false
    await userEvent.click(dialog().getByRole('button', { name: 'Try again' }))
    expect(await dialog().findByRole('checkbox', { name: /Kamran Shah/ })).toBeInTheDocument()
  })
})

describe('TripRunStaff, saving (spec M6-09 AC-4)', () => {
  it('keeps Save staff off until a tick changes', async () => {
    showStaff()
    await openPicker()

    expect(dialog().getByRole('button', { name: 'Save staff' })).toBeDisabled()
    await userEvent.click(box(/Kamran Shah/))
    expect(dialog().getByRole('button', { name: 'Save staff' })).toBeEnabled()
  })

  it('sends the whole list once, shows Saving…, then the toast and the new card', async () => {
    const answer = holdAnswer()
    const { replace } = showStaff({
      save: async (request) => {
        await answer.held
        const { userIds } = (await request.json()) as { userIds: string[] }
        return HttpResponse.json(
          tripRun({
            staff: [KAMRAN, NADIA].filter((who) => userIds.includes(who.id)).map((who) => ({ ...who, active: true })),
          }),
        )
      },
    })
    await openPicker()
    await userEvent.click(box(/Kamran Shah/))
    await userEvent.click(box(/Sara Malik/))
    await userEvent.click(box(/Usman Tariq/))

    await userEvent.click(dialog().getByRole('button', { name: 'Save staff' }))
    expect(dialog().getByRole('button', { name: 'Saving…' })).toBeDisabled()
    answer.release()

    expect(await screen.findByText('Staff updated')).toBeInTheDocument()
    expect(replace.requests).toHaveLength(1)
    const { userIds } = (await replace.requests[0]!.clone().json()) as { userIds: string[] }
    expect([...userIds].sort()).toEqual([KAMRAN.id, NADIA.id].sort())
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expectPeople('Kamran Shah', 'Nadia Hussain')
  })

  it.each([
    [400, 'Only active operations staff can be assigned'],
    [403, 'You are not assigned to this trip run'],
    [404, 'Trip run not found'],
  ])('shows the API refusal (%i) in the dialog', async (status, message) => {
    showStaff({ save: () => apiFailure(status, message) })
    await openPicker()

    await userEvent.click(box(/Kamran Shah/))
    await userEvent.click(dialog().getByRole('button', { name: 'Save staff' }))

    expect(await dialog().findByText(message)).toBeInTheDocument()
  })

  it('says the server could not be reached', async () => {
    showStaff({ save: () => HttpResponse.error() })
    await openPicker()

    await userEvent.click(box(/Kamran Shah/))
    await userEvent.click(dialog().getByRole('button', { name: 'Save staff' }))

    expect(
      await dialog().findByText('We could not reach the server. Please try again in a minute.'),
    ).toBeInTheDocument()
  })
})

describe('TripRunStaff, removing yourself (spec M6-09 AC-5, Q3 A)', () => {
  const warning = "You will lose access to this run's expenses and summary"

  it('warns operations before they untick themselves', async () => {
    showStaff()
    await openPicker()

    expect(dialog().queryByText(warning)).not.toBeInTheDocument()
    await userEvent.click(box(/Usman Tariq/))
    expect(dialog().getByText(warning)).toBeInTheDocument()
    await userEvent.click(box(/Usman Tariq/))
    expect(dialog().queryByText(warning)).not.toBeInTheDocument()
  })

  it('does not warn the super admin who unticks someone else', async () => {
    showStaff({ role: 'super_admin', userId: 'ayesha' })
    await openPicker()

    await userEvent.click(box(/Usman Tariq/))

    expect(dialog().queryByText(warning)).not.toBeInTheDocument()
    expect(dialog().queryByText('(you)')).not.toBeInTheDocument()
  })

  it('marks the signed-in operations person as you', async () => {
    showStaff()
    await openPicker()

    expect(box(/Usman Tariq/)).toHaveAccessibleName('Usman Tariq')
    expect(dialog().getByText('(you)')).toBeInTheDocument()
  })
})
