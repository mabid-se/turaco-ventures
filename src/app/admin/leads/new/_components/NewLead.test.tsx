import { Toaster } from '@/app/_components/ui/sonner'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createLeadHandler, ME, NEW_LEAD_ID, staffOptions, staffOptionsHandler } from '@/test/handlers/lead-detail'
import { quoteOptions } from '@/test/handlers/quote'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import NewLead from './NewLead'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const push = vi.fn()
const replace = vi.fn()

beforeEach(() => {
  push.mockReset()
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ push, replace, back: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

const SALES = { id: staffOptions[1]!.id, name: 'Bilal Ahmed', role: 'sales' as const }

function renderNew({
  me = { ...ME } as { id: string; name: string; role: 'admin' | 'sales' },
  create = createLeadHandler(),
} = {}) {
  const staff = staffOptionsHandler()
  server.use(create.handler, staff.handler)
  renderWithQuery(
    <>
      <NewLead options={quoteOptions} me={me} />
      <Toaster />
    </>,
  )
  return { create, staff }
}

const addButton = () => screen.getByRole('button', { name: /^Add/ })
async function fillRequired() {
  await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'Sana Tariq')
  await userEvent.type(screen.getByRole('textbox', { name: 'Phone' }), '300 1234567')
  await userEvent.click(within(screen.getByRole('group', { name: /^Source/ })).getByRole('radio', { name: 'Call' }))
}
const bodyOf = async (request: Request) => (await request.json()) as Record<string, unknown>

describe('NewLead, the form (spec M4-02 AC-2, AC-3)', () => {
  it('shows the three cards, the four required fields and starts on a trip', () => {
    renderNew()

    for (const name of ['Customer', 'Lead', 'Request']) expect(screen.getByRole('region', { name })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-required', 'true')
    expect(screen.getByRole('textbox', { name: 'Phone' })).toHaveAttribute('aria-required', 'true')
    expect(screen.getByRole('group', { name: /^Source/ })).toHaveTextContent('*')
    expect(screen.getByRole('group', { name: /^Request type/ })).toHaveTextContent('*')
    expect(screen.getByRole('radio', { name: 'A trip' })).toBeChecked()
    expect(screen.getByRole('textbox', { name: 'Email (optional)' })).not.toHaveAttribute('aria-required')
    expect(screen.getByText(/^Not on the list\? Choose "No specific trip"/)).toBeInTheDocument()
  })

  it('offers admins "Assigned to", Unassigned first and then Me', async () => {
    renderNew()

    const assignee = screen.getByRole('combobox', { name: 'Assigned to' })
    expect(assignee).toHaveTextContent('Unassigned')
    await userEvent.click(assignee)
    const options = await screen.findAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual([
      'Unassigned',
      'Me (Ayesha Khan)',
      'Bilal Ahmed',
      'Sara Malik',
      'Zainab Ali',
    ])
  })

  it('tells sales that the lead is theirs, with no assignee field', () => {
    renderNew({ me: SALES })

    expect(screen.queryByRole('combobox', { name: 'Assigned to' })).not.toBeInTheDocument()
    expect(screen.getByText('Leads you add are assigned to you.')).toBeInTheDocument()
  })

  it('shows the hotel and vehicle fields for their request types', async () => {
    renderNew()

    await userEvent.click(screen.getByRole('radio', { name: 'A hotel' }))
    expect(screen.getByRole('combobox', { name: 'Hotel' })).toBeInTheDocument()
    expect(screen.getByText(/^Not on the list\? Choose "Let us choose"/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Transport' }))
    expect(screen.getByRole('combobox', { name: 'Vehicle' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Something else' }))
    expect(screen.getByRole('textbox', { name: 'Where to (optional)' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'What the customer said' })).toBeInTheDocument()
  })
})

describe('NewLead, adding (spec M4-02 AC-4, AC-5)', () => {
  it('sends the filled fields once, shows the toast and opens the new lead', async () => {
    const { create } = renderNew()

    await fillRequired()
    await userEvent.click(screen.getByRole('combobox', { name: 'Assigned to' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Bilal Ahmed' }))
    await userEvent.click(addButton())

    expect(await screen.findByText('Lead TV 2611.59 added')).toBeInTheDocument()
    expect(push).toHaveBeenCalledWith(`/admin/leads/${NEW_LEAD_ID}`)
    expect(create.requests).toHaveLength(1)
    expect(await bodyOf(create.requests[0]!)).toEqual({
      requestType: 'trip',
      name: 'Sana Tariq',
      countryCode: '+92',
      phoneNumber: '300 1234567',
      preferredContact: 'whatsapp',
      source: 'call',
      adults: 1,
      children: 0,
      assignedToId: staffOptions[1]!.id,
      submissionKey: expect.any(String),
    })
  })

  it('sends no assignee for sales', async () => {
    const { create } = renderNew({ me: SALES })

    await fillRequired()
    await userEvent.click(addButton())

    await waitFor(() => expect(create.requests).toHaveLength(1))
    expect(await bodyOf(create.requests[0]!)).not.toHaveProperty('assignedToId')
  })

  it('is busy while saving, and a retry sends the same submission key', async () => {
    let calls = 0
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const create = createLeadHandler(async () => {
      calls += 1
      if (calls === 1) {
        await gate
        return apiError(500, 'Internal server error')
      }
      return HttpResponse.json({ id: NEW_LEAD_ID, leadNumber: 'TV 2611.59' }, { status: 201 })
    })
    renderNew({ create })

    await fillRequired()
    await userEvent.click(addButton())
    await waitFor(() => expect(addButton()).toHaveAccessibleName('Adding the lead'))
    expect(addButton()).toBeDisabled()
    release()
    expect(await screen.findByText('We could not save the lead')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Sana Tariq')

    await userEvent.click(addButton())
    await waitFor(() => expect(create.requests).toHaveLength(2))
    const [first, second] = await Promise.all(create.requests.map(bodyOf))
    expect(second!.submissionKey).toBe(first!.submissionKey)
  })
})

describe('NewLead, errors (spec M4-02 AC-6, Error behavior)', () => {
  it('marks the missing fields, focuses the first and sends nothing', async () => {
    const { create } = renderNew()

    await userEvent.click(addButton())

    expect(await screen.findByRole('alert')).toHaveTextContent('Please check the marked fields.')
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus()
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAccessibleDescription("Enter the customer's name")
    expect(screen.getByRole('group', { name: /^Source/ })).toHaveAccessibleDescription(
      'Choose where the lead came from',
    )
    expect(create.requests).toHaveLength(0)
  })

  it("shows the API's field errors under their fields", async () => {
    const message = 'Choose an active sales, admin or super admin user'
    renderNew({
      create: createLeadHandler(() => apiError(400, 'Validation failed', [{ field: 'assignedToId', message }])),
    })

    await fillRequired()
    await userEvent.click(addButton())

    expect(await screen.findByRole('alert')).toHaveTextContent('Please check the marked fields.')
    expect(screen.getByRole('combobox', { name: 'Assigned to' })).toHaveAccessibleDescription(
      expect.stringContaining(message),
    )
  })

  it("shows a 403's message as a toast", async () => {
    renderNew({ create: createLeadHandler(() => apiError(403, 'You cannot add leads')) })

    await fillRequired()
    await userEvent.click(addButton())

    expect(await screen.findByText('You cannot add leads')).toBeInTheDocument()
  })

  it('sends a signed-out person to sign in, back to this page after', async () => {
    renderNew({ create: createLeadHandler(() => apiError(401, 'Unauthorized')) })

    await fillRequired()
    await userEvent.click(addButton())

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?next=%2Fadmin%2Fleads%2Fnew'))
  })
})

describe('NewLead, the profession (spec M9-11 AC-1, AC-4, AC-6)', () => {
  const HELP = 'Printed on the receipt. Fill it in only if the customer agrees.'
  const profession = () => screen.getByRole('textbox', { name: 'Profession (optional)' })

  it('says where it is printed, and saves it with the lead', async () => {
    const { create } = renderNew()

    expect(profession()).toHaveAccessibleDescription(HELP)
    await fillRequired()
    await userEvent.type(profession(), 'Teacher')
    await userEvent.click(addButton())

    await waitFor(() => expect(create.requests).toHaveLength(1))
    expect(await bodyOf(create.requests[0]!)).toMatchObject({ profession: 'Teacher' })
  })

  it('refuses more than 80 characters and sends nothing', async () => {
    const { create } = renderNew()

    await fillRequired()
    await userEvent.click(profession())
    await userEvent.paste('a'.repeat(81))
    await userEvent.click(addButton())

    expect(await screen.findByText('Use at most 80 characters')).toBeInTheDocument()
    expect(profession()).toHaveAttribute('aria-invalid', 'true')
    expect(create.requests).toHaveLength(0)
  })

  it("shows the API's message under the field", async () => {
    const message = 'profession must be shorter than or equal to 80 characters'
    renderNew({
      create: createLeadHandler(() => apiError(400, 'Validation failed', [{ field: 'profession', message }])),
    })

    await fillRequired()
    await userEvent.click(addButton())

    await waitFor(() => expect(profession()).toHaveAccessibleDescription(expect.stringContaining(message)))
  })
})
