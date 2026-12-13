import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { parseStaffPage } from '@/lib/staff'
import { BILAL, invites, invitesHandler, page, staffListHandler, SUPER_ADMIN_ID, team } from '@/test/handlers/staff'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import StaffManager from './StaffManager'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()

beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace, push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  window.history.replaceState(null, '', '/admin/staff')
})
afterEach(() => window.history.replaceState(null, '', '/'))

type Answer = (request: Request) => Response | Promise<Response>

function renderStaff({ search = '', staff, invited }: { search?: string; staff?: Answer; invited?: Answer } = {}) {
  const list = staffListHandler(staff)
  const invitesList = invitesHandler(invited)
  server.use(list.handler, invitesList.handler)
  renderWithQuery(<StaffManager initial={parseStaffPage(new URLSearchParams(search))} meId={SUPER_ADMIN_ID} />)
  return { list, invitesList }
}

/** The list requests, without the header's one-row count (Q2 A). */
const listQueries = (requests: Request[]) =>
  requests.map((request) => new URL(request.url).searchParams).filter((query) => query.get('pageSize') !== '1')
const table = () => screen.getByRole('table', { name: 'Staff members' })
const rowOf = (name: string) => within(table()).getByRole('row', { name: new RegExp(name) })

describe('StaffManager, the list (spec M2-06 AC-2)', () => {
  it('moves between the tabs with the arrow keys (spec M7-01 AC-5)', async () => {
    renderStaff()
    const invites = await screen.findByRole('tab', { name: 'Invites 3' })

    screen.getByRole('tab', { name: 'Staff 8' }).focus()
    await userEvent.keyboard('{ArrowRight}')

    expect(invites).toHaveAttribute('aria-selected', 'true')
    expect(invites).toHaveFocus()
  })

  it('shows the whole team and the pending invites in the header, and both tab counts', async () => {
    renderStaff()

    expect(screen.getByRole('heading', { level: 1, name: 'Staff' })).toBeInTheDocument()
    expect(await screen.findByText('8 people')).toBeInTheDocument()
    expect(screen.getByText(/on the team · 2 invites waiting/)).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Staff 8' })).toHaveAttribute('aria-selected', 'true')
    expect(await screen.findByRole('tab', { name: 'Invites 3' })).toHaveAttribute('aria-selected', 'false')
  })

  it('lists name and email, phone, role, status and the joined date', async () => {
    renderStaff()

    await screen.findByRole('row', { name: /Bilal Ahmed/ })
    const headers = within(table())
      .getAllByRole('columnheader')
      .map((header) => header.textContent)
    expect(headers).toEqual(['Name/Email', 'Phone', 'Role', 'Status', 'Joined on', 'Actions'])
    const bilal = rowOf('Bilal Ahmed')
    for (const text of ['bilal.ahmed@example.com', '+92 333 4445566', 'Sales', 'Active', 'October 28th, 2026']) {
      expect(bilal).toHaveTextContent(text)
    }
    expect(within(bilal).getByText('BA')).toBeInTheDocument()
    expect(rowOf('Farhan Qadir')).toHaveTextContent('Deactivated')
    const usman = rowOf('Usman Tariq')
    expect(usman).toHaveTextContent('Not added')
    expect(within(usman).getByRole('presentation')).toHaveAttribute('src', 'https://lh3.googleusercontent.com/a/usman')
    expect(within(usman).queryByText('UT')).not.toBeInTheDocument()
    expect(within(screen.getByRole('list', { name: 'Staff members' })).getAllByRole('listitem')).toHaveLength(4)
  })

  it('marks the super admin\'s own row "You", with no actions', async () => {
    renderStaff()

    const own = await screen.findByRole('row', { name: /Ayesha Khan/ })
    expect(within(own).getByText('You')).toBeInTheDocument()
    expect(own).toHaveTextContent('Your own account')
    expect(screen.queryByRole('button', { name: 'Actions for Ayesha Khan' })).not.toBeInTheDocument()
    expect(within(rowOf('Bilal Ahmed')).getByRole('button', { name: 'Actions for Bilal Ahmed' })).toBeInTheDocument()
  })

  it('offers Change role and Deactivate, or Reactivate for a deactivated person', async () => {
    renderStaff()

    await userEvent.click(
      await within(await screen.findByRole('table')).findByRole('button', { name: 'Actions for Bilal Ahmed' }),
    )
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Change role', 'Deactivate'])
    await userEvent.keyboard('{Escape}')

    await userEvent.click(within(table()).getByRole('button', { name: 'Actions for Farhan Qadir' }))
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Change role', 'Reactivate'])
  })
})

describe('StaffManager, search and filters (spec M2-06 AC-3)', () => {
  it('hints that the box finds a name, email or phone (spec M2-15 AC-1)', async () => {
    renderStaff()
    await screen.findByRole('row', { name: /Bilal Ahmed/ })

    expect(screen.getByRole('searchbox', { name: 'Search staff' })).toHaveAttribute(
      'placeholder',
      'Name, email or phone',
    )
  })

  it('searches on Enter from page 1, by name or email', async () => {
    const { list } = renderStaff({ search: 'page=2' })
    await screen.findByRole('row', { name: /Bilal Ahmed/ })

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search staff' }), 'bilal{Enter}')

    await waitFor(() => expect(listQueries(list.requests).at(-1)?.get('q')).toBe('bilal'))
    expect(listQueries(list.requests).at(-1)?.get('page')).toBe('1')
  })

  it('searches by a phone as typed, from page 1, and shows the match (spec M2-15 AC-2)', async () => {
    const { list } = renderStaff({
      search: 'page=2',
      staff: (request) => HttpResponse.json(page(new URL(request.url).searchParams.get('q') ? [BILAL] : team)),
    })
    await screen.findByRole('row', { name: /Ayesha Khan/ })

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search staff' }), '0333 4445566{Enter}')

    await waitFor(() => expect(listQueries(list.requests).at(-1)?.get('q')).toBe('0333 4445566'))
    expect(listQueries(list.requests).at(-1)?.get('page')).toBe('1')
    await waitFor(() => expect(within(table()).queryByRole('row', { name: /Ayesha Khan/ })).not.toBeInTheDocument())
    expect(rowOf('Bilal Ahmed')).toHaveTextContent('+92 333 4445566')
  })

  it('sends several roles and Exclude, and labels the chips', async () => {
    const { list } = renderStaff()
    await screen.findByRole('row', { name: /Bilal Ahmed/ })

    await userEvent.click(screen.getByRole('button', { name: 'Role' }))
    await userEvent.click(screen.getByRole('option', { name: 'Sales' }))
    await userEvent.click(screen.getByRole('option', { name: 'Admin' }))
    await userEvent.click(screen.getByRole('button', { name: 'Exclude' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))

    await waitFor(() => expect(listQueries(list.requests).at(-1)?.getAll('role')).toEqual(['sales', 'admin']))
    expect(listQueries(list.requests).at(-1)?.get('roleMode')).toBe('exclude')
    expect(screen.getByRole('button', { name: 'Role: not Sales +1' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Status' }))
    await userEvent.click(screen.getByRole('option', { name: 'Deactivated' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(listQueries(list.requests).at(-1)?.getAll('status')).toEqual(['deactivated']))
    expect(screen.getByRole('button', { name: 'Status: Deactivated' })).toBeInTheDocument()
  })

  it('clears the search and filters', async () => {
    const { list } = renderStaff({ search: 'q=khan&role=sales' })
    await screen.findByRole('row', { name: /Bilal Ahmed/ })

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    await waitFor(() => expect(listQueries(list.requests).at(-1)?.toString()).toBe('page=1&pageSize=20'))
    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument()
  })
})

describe('StaffManager, URL and pages (spec M2-06 AC-4)', () => {
  it('keeps the tab, filters and page in the URL', async () => {
    renderStaff({ search: 'role=sales' })
    await screen.findByRole('row', { name: /Bilal Ahmed/ })

    await userEvent.click(screen.getByRole('tab', { name: /^Invites/ }))

    expect(window.location.search).toBe('?tab=invites&role=sales')
    expect(await screen.findByRole('table', { name: 'Invites' })).toBeInTheDocument()
  })

  it('shows where the list is and keeps the rows, marked busy, while the next page loads', async () => {
    let waitForNext = false
    renderStaff({
      search: 'page=2',
      staff: async () => {
        if (waitForNext) await delay('infinite')
        return HttpResponse.json(page(team, { page: 2, total: 46 }))
      },
    })

    expect(await screen.findByText('Showing 21 to 40 of 46')).toBeInTheDocument()
    waitForNext = true
    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }))

    expect(window.location.search).toBe('?page=3')
    await waitFor(() => expect(table()).toHaveAttribute('aria-busy', 'true'))
    expect(rowOf('Bilal Ahmed')).toBeInTheDocument()
  })
})

describe('StaffManager, the invites (spec M2-06 AC-5)', () => {
  it('shows each invite with its sent line, role, badge and expiry', async () => {
    renderStaff({ search: 'tab=invites' })

    const list = await screen.findByRole('table', { name: 'Invites' })
    const farah = await within(list).findByRole('row', { name: /farah\.naz@example\.com/ })
    for (const text of ['Sent November 25th, 2026 by Ayesha Khan', 'Sales', 'Pending', 'Expires December 2nd, 2026']) {
      expect(farah).toHaveTextContent(text)
    }
    expect(within(farah).getByRole('button', { name: 'Cancel invite for farah.naz@example.com' })).toBeInTheDocument()
    const omar = within(list).getByRole('row', { name: /omar\.farooq@example\.com/ })
    expect(omar).toHaveTextContent('Expired November 20th, 2026')
    expect(omar).toHaveTextContent('Sent November 13th, 2026')
    expect(omar).not.toHaveTextContent('by')
    expect(within(screen.getByRole('list', { name: 'Invites' })).getAllByRole('listitem')).toHaveLength(invites.length)
  })
})

describe('StaffManager, states (spec M2-06 AC-11)', () => {
  it('marks the table busy while the list loads', async () => {
    renderStaff({ staff: async () => delay('infinite').then(() => HttpResponse.json(page(team))) })

    expect(await screen.findByRole('table', { name: 'Staff members' })).toHaveAttribute('aria-busy', 'true')
  })

  it('says "Only you so far" when the super admin is alone', async () => {
    renderStaff({ staff: () => HttpResponse.json(page(team.slice(0, 1))) })

    expect(await screen.findByText('Only you so far')).toBeInTheDocument()
    expect(screen.getByText('Invite your team to share the work.')).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Ayesha Khan/ })).toBeInTheDocument()
  })

  it('says nobody matches a filtered list, with Clear filters (spec M2-15 AC-3)', async () => {
    renderStaff({ search: 'q=zz', staff: () => HttpResponse.json(page([])) })

    expect(await screen.findByText('Nobody matches these filters')).toBeInTheDocument()
    expect(screen.getByText('Try another name, email or phone, or clear the filters.')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Clear filters' }).length).toBeGreaterThan(0)
  })

  it('says no invites are waiting', async () => {
    renderStaff({ search: 'tab=invites', invited: () => HttpResponse.json(page([])) })

    expect(await screen.findByText('No invites waiting')).toBeInTheDocument()
    expect(
      screen.getByText('Invite someone with "Invite staff". Accepted and cancelled invites leave this list.'),
    ).toBeInTheDocument()
  })

  it('offers Try again when a list fails, and asks again', async () => {
    let fail = true
    const { list } = renderStaff({
      staff: () => (fail ? apiError(500, 'Internal server error') : HttpResponse.json(page(team))),
    })

    expect(await screen.findByText('We could not load this list')).toBeInTheDocument()
    expect(screen.getByText('Check your connection and try again.')).toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('row', { name: /Bilal Ahmed/ })).toBeInTheDocument()
    expect(listQueries(list.requests)).toHaveLength(2)
  })

  it('sends a signed-out person to sign in, back to this list after', async () => {
    renderStaff({ search: 'q=khan', staff: () => apiError(401, 'Please sign in to continue') })

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?next=%2Fadmin%2Fstaff%3Fq%3Dkhan'))
  })
})

describe('StaffManager, the actions (spec M2-06 AC-6 to AC-10)', () => {
  it('opens each dialog from the page', async () => {
    renderStaff()
    await screen.findByRole('row', { name: /Bilal Ahmed/ })

    await userEvent.click(screen.getByRole('button', { name: 'Invite staff' }))
    expect(screen.getByRole('dialog', { name: 'Invite staff' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')

    await userEvent.click(within(table()).getByRole('button', { name: 'Actions for Bilal Ahmed' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Change role' }))
    expect(await screen.findByRole('dialog', { name: 'Change role' })).toHaveTextContent('Now Sales')
    await userEvent.keyboard('{Escape}')

    await userEvent.click(within(table()).getByRole('button', { name: 'Actions for Farhan Qadir' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Reactivate' }))
    expect(await screen.findByRole('alertdialog', { name: 'Reactivate Farhan Qadir?' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')

    await userEvent.click(screen.getByRole('tab', { name: /^Invites/ }))
    const list = await screen.findByRole('table', { name: 'Invites' })
    await userEvent.click(await within(list).findByRole('button', { name: 'Cancel invite for imran.shah@example.com' }))
    expect(await screen.findByRole('alertdialog', { name: 'Cancel this invite?' })).toHaveTextContent(
      'imran.shah@example.com',
    )
  })
})

describe('StaffManager, motion (spec M2-06 AC-12)', () => {
  it('fades the loaded list in, and not at all with reduced motion', async () => {
    renderStaff()

    const results = await screen.findByRole('tabpanel', { name: /^Staff/ })
    expect(results).toHaveClass('transition-opacity', 'starting:opacity-0', 'motion-reduce:transition-none')
  })
})
