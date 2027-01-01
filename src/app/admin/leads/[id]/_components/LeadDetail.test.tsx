import { Toaster } from '@/app/_components/ui/sonner'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { addGoogleContactHandler, googleContactHandler, notAddedCard } from '@/test/handlers/google-contact'
import {
  accountMatchesHandler,
  archiveLeadHandler,
  createLeadNoteHandler,
  LEAD_ID,
  leadDetail,
  leadHandler,
  leadNote,
  ME,
  staffOptions,
  staffOptionsHandler,
  updateLeadHandler,
} from '@/test/handlers/lead-detail'
import { listQuotationsHandler } from '@/test/handlers/quotations'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { rememberSave } from '@/test/remember-save'
import { holdAnswer, openedEarlier, renderWithQuery } from '@/test/render'

import LeadDetail from './LeadDetail'
import { axeViolations } from '@/test/axe'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()
const push = vi.fn()

beforeEach(() => {
  // The Quotations card (spec M4-03 AC-1) asks for the lead's quotations on every render of the page.
  server.use(listQuotationsHandler().handler, accountMatchesHandler().handler, googleContactHandler().handler)
  replace.mockReset()
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace, push } as unknown as ReturnType<typeof useRouter>)
})

type Lead = ReturnType<typeof leadDetail>
const BILAL = { id: staffOptions[1]!.id, name: 'Bilal Ahmed', image: null }
const SALES_ME = { id: BILAL.id, name: BILAL.name, role: 'sales' as const }

function renderDetail({ lead = leadDetail(), me = { ...ME } }: { lead?: Lead; me?: typeof SALES_ME | typeof ME } = {}) {
  const get = leadHandler(() => HttpResponse.json(lead))
  const update = updateLeadHandler()
  const note = createLeadNoteHandler()
  const staff = staffOptionsHandler()
  server.use(get.handler, update.handler, note.handler, staff.handler)
  const view = renderWithQuery(
    <>
      <LeadDetail id={LEAD_ID} me={me} />
      <Toaster />
    </>,
  )
  return { get, update, note, staff, ...view }
}

const updateCard = () => screen.getByRole('region', { name: 'Update lead' })
const pick = async (field: string, option: string | RegExp) => {
  await userEvent.click(within(updateCard()).getByRole('combobox', { name: field }))
  await userEvent.click(await screen.findByRole('option', { name: option }))
}
const save = () => within(updateCard()).getByRole('button', { name: 'Save' })

describe('LeadDetail, the facts (spec M2-05 AC-10)', () => {
  it('shows the header, Request and Contact cards with links to reach the customer', async () => {
    renderDetail()

    expect(await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })).toBeInTheDocument()
    expect(screen.getByText('TV 2611.58')).toBeInTheDocument()
    expect(screen.getByText('Trip request')).toBeInTheDocument()
    expect(screen.getByText('Received November 17th, 2026, 9:42 AM')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', 'https://wa.me/923014567890')
    expect(screen.getByRole('link', { name: 'Call' })).toHaveAttribute('href', 'tel:+923014567890')

    const request = screen.getByRole('region', { name: 'Request' })
    for (const text of [
      'Families',
      'December 4th, 2026 - December 8th, 2026',
      'Fixed departure',
      '5 days',
      '(Fri-Tue)',
      '2 adults, 1 child',
      'Islamabad',
      'Pine Park Shogran · Deluxe Double · 2 rooms',
      'Toyota Hiace · 1 vehicle',
      'Can we get a room with a heater? We are travelling with our 6-year-old son.',
    ]) {
      expect(within(request).getByText(text)).toBeInTheDocument()
    }

    const contact = screen.getByRole('region', { name: 'Contact' })
    expect(within(contact).getByText('+92 301 4567890')).toBeInTheDocument()
    expect(within(contact).getByText('Prefers WhatsApp')).toBeInTheDocument()
    expect(within(contact).getByRole('link', { name: 'hamza.iqbal@example.com' })).toHaveAttribute(
      'href',
      'mailto:hamza.iqbal@example.com',
    )
    expect(within(contact).getByText('Lahore')).toBeInTheDocument()
    expect(within(contact).getByText('Customer account')).toBeInTheDocument()
  })

  it('leaves out the facts the lead does not have', async () => {
    renderDetail({
      lead: leadDetail({
        email: null,
        city: null,
        category: null,
        departure: null,
        startCity: null,
        message: null,
        items: [],
        account: null,
        travelStartDate: null,
        travelEndDate: null,
        days: null,
      }),
    })

    await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })
    for (const term of ['Email', 'Lives in', 'Starting from', 'Message', 'Hotels and transport', 'Days']) {
      expect(screen.queryByText(term)).not.toBeInTheDocument()
    }
    expect(screen.queryByText('Fixed departure')).not.toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Request' })).getByText('Not set')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Contact' })).getByText('Not linked yet')).toBeInTheDocument()
  })
})

describe('LeadDetail, update with Save (spec M2-05 AC-11 to AC-13)', () => {
  const assigned = leadDetail({ status: 'in_discussion', assignedTo: BILAL })

  it('sends nothing before Save, then only the changed field', async () => {
    const { update } = renderDetail({ lead: assigned })
    await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })
    expect(within(updateCard()).getByText('No changes yet')).toBeInTheDocument()
    expect(save()).toBeDisabled()

    await pick('Status', 'Quoted')
    expect(within(updateCard()).getByText('1 change: status')).toBeInTheDocument()
    expect(update.requests).toHaveLength(0)

    await userEvent.click(save())
    await waitFor(() => expect(update.requests).toHaveLength(1))
    expect(await update.requests[0]!.json()).toEqual({ status: 'quoted' })
  })

  it('picks Me when an admin moves an unassigned lead past New (AC-12)', async () => {
    const { update } = renderDetail()
    await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })

    await pick('Status', 'In discussion')

    expect(within(updateCard()).getByRole('combobox', { name: 'Assigned to' })).toHaveTextContent('Me (Ayesha Khan)')
    expect(
      within(updateCard()).getByText(
        'We picked you, because a lead after New needs someone assigned. You can choose someone else.',
      ),
    ).toBeInTheDocument()
    expect(within(updateCard()).getByText('2 changes: status and assigned to')).toBeInTheDocument()
    await userEvent.click(save())
    await waitFor(() => expect(update.requests).toHaveLength(1))
    expect(await update.requests[0]!.json()).toEqual({ status: 'in_discussion', assignedToId: ME.id })
  })

  it('lets an admin pick anyone on the team, or nobody', async () => {
    const { update } = renderDetail({ lead: assigned })
    await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })

    await pick('Assigned to', 'Unassigned')
    await userEvent.click(save())

    await waitFor(() => expect(update.requests).toHaveLength(1))
    expect(await update.requests[0]!.json()).toEqual({ assignedToId: null })
  })

  it('shows sales "Assigned to you" as text, and they change only the status (AC-12)', async () => {
    const { staff } = renderDetail({ lead: leadDetail({ status: 'in_discussion', assignedTo: BILAL }), me: SALES_ME })
    await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })

    expect(within(updateCard()).getByText('Assigned to you')).toBeInTheDocument()
    expect(within(updateCard()).queryByRole('combobox', { name: 'Assigned to' })).not.toBeInTheDocument()
    expect(within(updateCard()).getByRole('combobox', { name: 'Status' })).toBeInTheDocument()
    expect(staff.requests).toHaveLength(0)
  })

  it('confirms with a toast, shows the new history and refreshes the lists (AC-13)', async () => {
    const { update, client } = renderDetail()
    rememberSave<Lead>(
      updateLeadHandler(() =>
        HttpResponse.json(
          leadDetail({
            status: 'in_discussion',
            assignedTo: { id: ME.id, name: ME.name, image: null },
            notes: [
              leadNote({
                id: 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
                kind: 'history',
                text: 'Assigned to Ayesha Khan',
              }),
            ],
          }),
        ),
      ),
      (saved) => leadHandler(() => HttpResponse.json(saved)),
    )
    const lists = [
      ['admin', 'leads', 'list'],
      ['admin', 'dashboard'],
    ]
    const nowOld = openedEarlier(client, ...lists)
    await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })

    await pick('Status', 'In discussion')
    await userEvent.click(save())

    // Sonner can briefly draw a toast twice while it lays out the stack.
    expect((await screen.findAllByText('Lead updated'))[0]).toBeInTheDocument()
    expect(screen.getAllByText('Assigned to you. Status In discussion.')[0]).toBeInTheDocument()
    const notes = await screen.findByRole('list', { name: 'Notes and history' })
    expect(within(notes).getByText(/^Assigned to Ayesha Khan/)).toBeInTheDocument()
    expect(nowOld()).toEqual(lists)
    expect(update.requests).toHaveLength(0)
  })

  it("shows the API's field error under its field (AC-13)", async () => {
    renderDetail({ lead: assigned })
    server.use(
      updateLeadHandler(() =>
        apiError(400, 'Validation failed', [
          { field: 'assignedToId', message: 'Assign this lead before moving it to In discussion' },
        ]),
      ).handler,
    )
    await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })

    await pick('Assigned to', 'Unassigned')
    await userEvent.click(save())

    expect(
      await within(updateCard()).findByText('Assign this lead before moving it to In discussion'),
    ).toBeInTheDocument()
    expect(within(updateCard()).getByRole('combobox', { name: 'Assigned to' })).toHaveAttribute('aria-invalid', 'true')
  })

  it('keeps the changes in the form when Save fails (AC-13)', async () => {
    renderDetail({ lead: assigned })
    server.use(updateLeadHandler(() => apiError(500, 'Internal server error')).handler)
    await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })

    await pick('Status', 'Quoted')
    await userEvent.click(save())

    const alert = await within(updateCard()).findByRole('alert')
    expect(alert).toHaveTextContent('We could not save the changes')
    expect(alert).toHaveTextContent('Your changes are still in the form. Check your connection and press Save again.')
    expect(within(updateCard()).getByRole('combobox', { name: 'Status' })).toHaveTextContent('Quoted')
  })
})

describe('LeadDetail, notes and history (spec M2-05 AC-14)', () => {
  it('lists the notes oldest first, history as short lines and staff notes as cards', async () => {
    renderDetail()

    const notes = await screen.findByRole('list', { name: 'Notes and history' })
    const items = within(notes).getAllByRole('listitem')
    expect(items[0]).toHaveAttribute('data-kind', 'staff')
    expect(items[0]).toHaveTextContent('Bilal Ahmed')
    expect(items[0]).toHaveTextContent('November 17th, 2026, 9:58 AM')
    expect(items[0]).toHaveTextContent('Called once, no answer. Sent the trip details on WhatsApp.')
    expect(items[1]).toHaveAttribute('data-kind', 'history')
    expect(items[1]).toHaveTextContent(
      'Status changed from New to In discussion · Zainab Ali · November 17th, 2026, 11:42 AM',
    )
  })

  it('searches the note text and who added it, with no new request', async () => {
    const { get } = renderDetail()
    await screen.findByRole('list', { name: 'Notes and history' })
    const search = screen.getByRole('searchbox', { name: 'Search notes or names' })

    await userEvent.type(search, 'zainab')
    expect(within(screen.getByRole('list', { name: 'Notes and history' })).getAllByRole('listitem')).toHaveLength(1)

    await userEvent.clear(search)
    await userEvent.type(search, 'heater')
    expect(screen.getByText('No notes match')).toBeInTheDocument()
    expect(screen.getByText('Try other words or another name, or clear the search.')).toBeInTheDocument()
    expect(get.requests).toHaveLength(1)
  })
})

describe('LeadDetail, add a note (spec M2-05 AC-15)', () => {
  it('adds the note once, confirms it and clears the box', async () => {
    let added = false
    const { note } = renderDetail()
    server.use(
      leadHandler(() =>
        HttpResponse.json(leadDetail({ notes: added ? [leadNote({ text: 'Pine Park confirmed a heater.' })] : [] })),
      ).handler,
    )
    const box = await screen.findByRole('textbox', { name: 'Add a note' })
    expect(screen.getByRole('button', { name: 'Add note' })).toBeDisabled()

    await userEvent.type(box, 'Pine Park confirmed a heater.')
    expect(screen.getByText('29 / 2000')).toBeInTheDocument()
    added = true
    await userEvent.click(screen.getByRole('button', { name: 'Add note' }))

    expect(await screen.findByText('Note added')).toBeInTheDocument()
    expect(await note.requests[0]!.json()).toEqual({ text: 'Pine Park confirmed a heater.' })
    expect(box).toHaveValue('')
    expect(await screen.findByText('Pine Park confirmed a heater.')).toBeInTheDocument()
  })

  it('is busy while adding, so a second press sends nothing', async () => {
    const { note } = renderDetail()
    server.use(
      createLeadNoteHandler(async () => {
        await delay('infinite')
        return HttpResponse.json({})
      }).handler,
    )
    const box = await screen.findByRole('textbox', { name: 'Add a note' })
    await userEvent.type(box, 'Called again.')

    await userEvent.click(screen.getByRole('button', { name: 'Add note' }))
    const busy = await screen.findByRole('button', { name: 'Adding' })
    expect(busy).toBeDisabled()
    await userEvent.click(busy)
    expect(note.requests).toHaveLength(0)
  })

  it('sends nothing over 2000 characters', async () => {
    const { note } = renderDetail()
    const box = await screen.findByRole('textbox', { name: 'Add a note' })

    fireEvent.change(box, { target: { value: 'a'.repeat(2001) } })
    await userEvent.click(screen.getByRole('button', { name: 'Add note' }))

    expect(await screen.findByText('Keep the note to 2000 characters or fewer')).toBeInTheDocument()
    expect(screen.getByText('2001 / 2000')).toBeInTheDocument()
    expect(note.requests).toHaveLength(0)
  })

  it('keeps the text when adding fails', async () => {
    renderDetail()
    server.use(createLeadNoteHandler(() => apiError(500, 'Internal server error')).handler)
    const box = await screen.findByRole('textbox', { name: 'Add a note' })
    await userEvent.type(box, 'Called again.')

    await userEvent.click(screen.getByRole('button', { name: 'Add note' }))

    expect(
      await screen.findByText('We could not add the note. Your text is still here; try again.'),
    ).toBeInTheDocument()
    expect(box).toHaveValue('Called again.')
  })
})

describe('LeadDetail, states (spec M2-05 AC-16, AC-17)', () => {
  it('shows a skeleton, marked busy, while loading', () => {
    server.use(
      leadHandler(async () => {
        await delay('infinite')
        return HttpResponse.json(leadDetail())
      }).handler,
    )
    renderWithQuery(<LeadDetail id={LEAD_ID} me={ME} />)

    expect(screen.getByRole('region', { name: 'Loading the lead' })).toHaveAttribute('aria-busy', 'true')
  })

  it.each([404, 403])('says the lead cannot be found for a %s', async (status) => {
    server.use(leadHandler(() => apiError(status, 'Not found')).handler)
    renderWithQuery(<LeadDetail id={LEAD_ID} me={ME} />)

    expect(await screen.findByRole('heading', { name: 'We could not find this lead' })).toBeInTheDocument()
    expect(screen.getByText('The link may be incomplete, or the lead is no longer in your list.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to leads' })).toHaveAttribute('href', '/admin/leads')
  })

  it('shows the error with Try again for a server failure', async () => {
    let failing = true
    server.use(leadHandler(() => (failing ? apiError(500, 'Down') : HttpResponse.json(leadDetail()))).handler)
    renderWithQuery(<LeadDetail id={LEAD_ID} me={ME} />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('We could not load this lead')
    expect(alert).toHaveTextContent('Check your connection and try again.')
    failing = false
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })).toBeInTheDocument()
  })

  it('sends a signed-out person to sign in, back to this address after (M9-02 AC-8)', async () => {
    window.history.replaceState(null, '', '/admin/leads/TV-2611-58')
    server.use(leadHandler(() => apiError(401, 'Please sign in to continue')).handler)
    renderWithQuery(<LeadDetail id="TV-2611-58" me={ME} />)

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?next=%2Fadmin%2Fleads%2FTV-2611-58'))
    window.history.replaceState(null, '', '/')
  })

  it('fades the loaded lead in, with no motion under reduced motion (AC-17)', async () => {
    renderDetail()
    const lead = await screen.findByRole('article', { name: 'Hamza Iqbal' })
    expect(lead).toHaveClass('starting:opacity-0', 'motion-reduce:transition-none')
  })
})

describe('LeadDetail, edit details and archive (spec M4-02 AC-7, AC-9, AC-10)', () => {
  const archive = async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'More actions for Hamza Iqbal' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Archive lead' }))
    return screen.findByRole('alertdialog', { name: 'Archive this lead?' })
  }

  it('links Edit details to the edit page', async () => {
    renderDetail()

    expect(await screen.findByRole('link', { name: 'Edit details' })).toHaveAttribute(
      'href',
      '/admin/leads/TV-2611-58/edit',
    )
  })

  it('archives nothing when the person keeps the lead', async () => {
    const remove = archiveLeadHandler()
    server.use(remove.handler)
    renderDetail()

    const dialog = await archive()
    expect(dialog).toHaveTextContent('The number TV 2611.58 is never used again. This cannot be undone.')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep lead' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(remove.requests).toHaveLength(0)
  })

  it('archives once, then opens the list with the toast', async () => {
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const remove = archiveLeadHandler(async () => {
      await gate
      return HttpResponse.json(leadDetail({ archivedAt: '2026-11-17T08:00:00.000Z' }))
    })
    server.use(remove.handler)
    renderDetail()

    const dialog = await archive()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive lead' }))

    const busy = await within(dialog).findByRole('button', { name: 'Archiving' })
    expect(busy).toBeDisabled()
    await userEvent.click(busy)
    release()

    expect(await screen.findByText('Lead TV 2611.58 archived')).toBeInTheDocument()
    expect(push).toHaveBeenCalledWith('/admin/leads')
    expect(remove.requests).toHaveLength(1)
  })

  it('keeps the dialog open with the reason when archiving fails', async () => {
    server.use(archiveLeadHandler(() => apiError(500, 'Internal server error')).handler)
    renderDetail()

    const dialog = await archive()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive lead' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'We could not reach the server. Please try again in a minute.',
    )
    expect(push).not.toHaveBeenCalled()
  })

  it("shows a 403's message as a toast", async () => {
    server.use(archiveLeadHandler(() => apiError(403, 'You cannot archive this lead')).handler)
    renderDetail()

    const dialog = await archive()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive lead' }))

    expect(await screen.findByText('You cannot archive this lead')).toBeInTheDocument()
  })
})

describe('LeadDetail, the Quick quote tag (spec M4-07 AC-10)', () => {
  it('tags a website request in the header', async () => {
    renderDetail()
    expect(await screen.findByText('Quick quote')).toBeInTheDocument()
  })

  it('leaves it off a lead the team added', async () => {
    renderDetail({ lead: leadDetail({ source: 'call' }) })
    await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })
    expect(screen.queryByText('Quick quote')).not.toBeInTheDocument()
  })
})

describe('LeadDetail accessibility (spec M7-01 AC-1, AC-7, AC-11)', () => {
  it('has no problems axe can find', async () => {
    const { container } = renderDetail()
    await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })

    expect(await axeViolations(container)).toEqual([])
  })
})

describe('LeadDetail, Google Contacts (spec M9-03 AC-7)', () => {
  it('opens before Google answers', async () => {
    const { held, release } = holdAnswer()
    server.use(
      googleContactHandler(async () => {
        await held
        return HttpResponse.json(notAddedCard)
      }).handler,
    )
    renderDetail()

    expect(await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Loading the Google contact' })).toBeInTheDocument()
    release()
    expect(await screen.findByRole('button', { name: 'Add to Google Contacts' })).toBeInTheDocument()
  })

  it('shows the new history line after adding', async () => {
    const google = googleContactHandler(() => HttpResponse.json(notAddedCard))
    const added = leadDetail({
      notes: [...leadDetail().notes, leadNote({ id: 'note-google', text: 'Added to Google', kind: 'history' })],
    })
    const add = addGoogleContactHandler()
    const lead = leadHandler(() => HttpResponse.json(add.requests.length > 0 ? added : leadDetail()))
    server.use(google.handler, add.handler)
    renderDetail()
    server.use(lead.handler)

    await userEvent.click(await screen.findByRole('button', { name: 'Add to Google Contacts' }))

    expect(await screen.findByText(/^Added to Google ·/)).toBeInTheDocument()
  })

  it('shows no card to operations, and does not ask Google', async () => {
    const google = googleContactHandler(() => HttpResponse.json(notAddedCard))
    server.use(google.handler)
    renderDetail({ me: { ...ME, role: 'operations' } as unknown as typeof ME })

    await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })
    expect(screen.queryByRole('region', { name: 'Google Contacts' })).not.toBeInTheDocument()
    expect(google.requests).toHaveLength(0)
  })

  it('does not ask Google again after a typed note', async () => {
    const google = googleContactHandler(() => HttpResponse.json(notAddedCard))
    server.use(google.handler)
    const { note } = renderDetail()
    await screen.findByRole('button', { name: 'Add to Google Contacts' })

    await userEvent.type(screen.getByRole('textbox', { name: 'Add a note' }), 'Called, no answer')
    await userEvent.click(screen.getByRole('button', { name: 'Add note' }))

    await waitFor(() => expect(note.requests).toHaveLength(1))
    expect(google.requests).toHaveLength(1)
  })
})
