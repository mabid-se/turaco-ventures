import { Toaster } from '@/app/_components/ui/sonner'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { googleContactHandler } from '@/test/handlers/google-contact'
import {
  accountMatch,
  accountMatchesHandler,
  LEAD_ID,
  leadDetail,
  leadHandler,
  linkLeadHandler,
  ME,
  staffOptionsHandler,
} from '@/test/handlers/lead-detail'
import { listQuotationsHandler } from '@/test/handlers/quotations'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { rememberSave } from '@/test/remember-save'
import { holdAnswer, renderWithQuery } from '@/test/render'

import LeadDetail from './LeadDetail'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  server.use(listQuotationsHandler().handler, staffOptionsHandler().handler, googleContactHandler().handler)
})
afterEach(() => toast.dismiss())

const UNLINKED = leadDetail({ account: null })
const WORK = accountMatch({
  id: '9c0d1e2f-3a4b-4c5d-8e6f-7a8b9c0d1e2f',
  name: 'Hamza I.',
  email: 'hamza.work@example.com',
  matchedOn: ['phone'],
  createdAt: '2026-11-20T05:00:00.000Z',
})

type Me = typeof ME | { id: string; name: string; role: 'operations' | 'accounts' }
const renderLead = ({ lead = UNLINKED, matches = [accountMatch(), WORK], me = ME as Me } = {}) => {
  let shown = lead
  const get = leadHandler(() => HttpResponse.json(shown))
  const list = accountMatchesHandler(() => HttpResponse.json({ data: matches }))
  server.use(get.handler, list.handler)
  renderWithQuery(
    <>
      <LeadDetail id={LEAD_ID} me={me} />
      <Toaster />
    </>,
  )
  return { get, list, show: (next: typeof lead) => (shown = next) }
}
const card = () => screen.findByRole('region', { name: 'Matching customer accounts' })
const openConfirm = async () => {
  const [first] = await within(await card()).findAllByRole('listitem')
  await userEvent.click(within(first!).getByRole('button', { name: 'Link to this account' }))
  return screen.findByRole('alertdialog', { name: 'Link this lead to Hamza Iqbal?' })
}

describe('AccountMatches (spec M5-06b AC-2, AC-3, AC-7)', () => {
  it('lists the matches in API order with what they match on (AC-2)', async () => {
    renderLead()

    const matches = within(await card())
    expect(
      matches.getByText(
        'Same phone or email as this lead. Linking moves the lead and its quotations to that account, so the customer sees them under My quotes.',
      ),
    ).toBeInTheDocument()
    const [first, second] = await matches.findAllByRole('listitem')
    expect(first).toHaveTextContent('HIHamza Iqbalhamza.iqbal@example.com+92 301 4567890Joined November 3rd, 2026')
    expect(first).toHaveTextContent('Matches onPhoneEmail')
    expect(second).toHaveTextContent('Hamza I.hamza.work@example.com')
    expect(second).toHaveTextContent('Matches onPhone')
    expect(second).not.toHaveTextContent('Matches onPhoneEmail')
  })

  it('says no account has the phone or email yet (AC-3)', async () => {
    renderLead({ matches: [] })

    expect(
      await screen.findByText(
        'No customer account has this phone or email yet. If Hamza signs up with them later, the account shows here.',
      ),
    ).toBeInTheDocument()
  })

  it('shows a skeleton, then an error with Try again (UI states)', async () => {
    renderLead()
    const { held, release } = holdAnswer()
    let fail = true
    server.use(
      accountMatchesHandler(async () => {
        await held
        return fail ? apiError(500, 'Server error') : HttpResponse.json({ data: [WORK] })
      }).handler,
    )

    expect(await screen.findByRole('status', { name: 'Loading matching accounts' })).toBeInTheDocument()
    release()
    expect(await screen.findByText('We could not load matching accounts.')).toBeInTheDocument()
    fail = false
    await userEvent.click(within(await card()).getByRole('button', { name: 'Try again' }))
    expect(await within(await card()).findByText('Hamza I.')).toBeInTheDocument()
  })

  it.each([
    ['a lead with an account', { lead: leadDetail() }],
    ['operations', { me: { id: ME.id, name: ME.name, role: 'operations' as const } }],
  ])('shows no card and asks nothing for %s (AC-7)', async (_, options) => {
    const { list } = renderLead(options)

    await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })
    expect(screen.queryByRole('region', { name: 'Matching customer accounts' })).not.toBeInTheDocument()
    expect(list.requests).toHaveLength(0)
  })
})

describe('AccountMatches, linking (spec M5-06b AC-4 to AC-6)', () => {
  it('asks first, links once while "Linking…", then fills the account row and the notes (AC-4, AC-5)', async () => {
    const { held, release } = holdAnswer()
    const { show } = renderLead()
    const link = linkLeadHandler(async () => {
      await held
      const linked = leadDetail()
      show({ ...linked, notes: [...linked.notes] })
      return HttpResponse.json(linked)
    })
    server.use(link.handler)

    const confirm = within(await openConfirm())
    expect(confirm.getByText('hamza.iqbal@example.com · +92 301 4567890')).toBeInTheDocument()
    expect(
      confirm.getByText(
        'TV 2611.58 and its quotations move to this account. Hamza then sees the sent quotations under My quotes. Check it is the right person: there is no unlink.',
      ),
    ).toBeInTheDocument()
    expect(confirm.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
    await userEvent.click(confirm.getByRole('button', { name: 'Link account' }))

    expect(await screen.findByRole('button', { name: 'Linking…' })).toBeDisabled()
    release()
    expect(await screen.findByText("Linked to Hamza Iqbal's account")).toBeInTheDocument()
    expect(screen.getByText('The lead and its quotations now show under My quotes.')).toBeInTheDocument()
    expect(await link.requests[0]!.json()).toEqual({ userId: accountMatch().id })
    expect(link.requests).toHaveLength(1)
    const contact = within(screen.getByRole('region', { name: 'Contact' }))
    expect(contact.queryByText('Not linked yet')).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Matching customer accounts' })).not.toBeInTheDocument()
  })

  it('adds the history note from the linked lead (AC-5)', async () => {
    renderLead()
    rememberSave<typeof UNLINKED>(linkLeadHandler(), (saved) => leadHandler(() => HttpResponse.json(saved)))

    const confirm = within(await openConfirm())
    await userEvent.click(confirm.getByRole('button', { name: 'Link account' }))

    expect(await screen.findByText(/^Linked to customer account Hamza Iqbal ·/)).toBeInTheDocument()
  })

  it.each([
    [409, 'Lead already linked', 'This lead is already linked to another account', 'get'],
    [422, 'No match', "This account does not match the lead's phone or email", 'list'],
    [404, 'Customer not found', 'Customer not found', 'list'],
    [500, 'Server error', 'We could not reach the server. Please try again in a minute.', 'none'],
  ] as const)('explains a %i in the dialog and reloads what changed (AC-6)', async (status, message, line, reload) => {
    const { get, list } = renderLead()
    server.use(linkLeadHandler(() => apiError(status, message)).handler)

    const confirm = within(await openConfirm())
    const before = { get: get.requests.length, list: list.requests.length, none: 0 }
    await userEvent.click(confirm.getByRole('button', { name: 'Link account' }))

    expect(await confirm.findByText(line)).toBeInTheDocument()
    if (reload !== 'none') {
      await vi.waitFor(() => expect({ get, list }[reload].requests.length).toBeGreaterThan(before[reload]))
    }
  })
})
