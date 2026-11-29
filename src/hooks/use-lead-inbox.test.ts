import { act, waitFor } from '@testing-library/react'
import { delay, HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DEFAULT_INBOX, parseLeadInbox, withStatusTab } from '@/lib/lead-inbox'
import { leadItem, leadList, leadsHandler, newestLeads } from '@/test/handlers/leads'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'

import { useLeadInbox } from './use-lead-inbox'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()

beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace } as unknown as ReturnType<typeof useRouter>)
  window.history.replaceState(null, '', '/admin/leads')
})
afterEach(() => window.history.replaceState(null, '', '/'))

const queryOf = (request: Request) => new URL(request.url).searchParams

describe('useLeadInbox (spec M2-05)', () => {
  it('asks for the five open statuses when the URL has none (AC-3)', async () => {
    const leads = leadsHandler(() => HttpResponse.json(leadList(newestLeads, { pageSize: 20, total: 134 })))
    server.use(leads.handler)

    const { result } = renderHookWithQuery(() => useLeadInbox(DEFAULT_INBOX))

    await waitFor(() => expect(result.current.list.status).toBe('ready'))
    const query = queryOf(leads.requests[0]!)
    expect(query.getAll('status')).toEqual(['new', 'in_discussion', 'quoted', 'postponed', 'no_response'])
    expect([query.get('page'), query.get('pageSize')]).toEqual(['1', '20'])
    expect(result.current.list).toMatchObject({ total: 134, pageCount: 7 })
  })

  it('writes a change to the URL and asks the API again (AC-4, AC-7)', async () => {
    const leads = leadsHandler()
    server.use(leads.handler)
    const { result } = renderHookWithQuery(() => useLeadInbox(DEFAULT_INBOX))
    await waitFor(() => expect(result.current.list.status).toBe('ready'))

    act(() => result.current.update(withStatusTab(result.current.state, 'new')))

    expect(window.location.search).toBe('?status=new')
    await waitFor(() => expect(leads.requests).toHaveLength(2))
    expect(queryOf(leads.requests[1]!).getAll('status')).toEqual(['new'])
  })

  it('shows the earlier list again on Back (AC-7)', async () => {
    server.use(leadsHandler().handler)
    const { result } = renderHookWithQuery(() => useLeadInbox(DEFAULT_INBOX))
    act(() => result.current.update(withStatusTab(result.current.state, 'finished')))

    act(() => {
      window.history.replaceState(null, '', '/admin/leads?status=new')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })

    expect(result.current.state).toEqual(parseLeadInbox(new URLSearchParams('status=new')))
  })

  it('keeps the current rows, marked as paging, while the next page loads (AC-6)', async () => {
    let page2 = false
    server.use(
      leadsHandler(async () => {
        if (!page2) return HttpResponse.json(leadList(newestLeads, { pageSize: 20, total: 134 }))
        await delay('infinite')
        return HttpResponse.json(leadList([]))
      }).handler,
    )
    const { result } = renderHookWithQuery(() => useLeadInbox(DEFAULT_INBOX))
    await waitFor(() => expect(result.current.list.status).toBe('ready'))

    page2 = true
    act(() => result.current.update({ ...result.current.state, page: 2 }))

    await waitFor(() => expect(result.current.list).toMatchObject({ status: 'ready', isPaging: true }))
    expect(result.current.list.status === 'ready' && result.current.list.leads).toHaveLength(5)
  })

  it('sends a signed-out person to sign in with this list as next (Error behavior)', async () => {
    server.use(leadsHandler(() => apiError(401, 'Please sign in to continue')).handler)

    renderHookWithQuery(() => useLeadInbox(parseLeadInbox(new URLSearchParams('status=new'))))

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?next=%2Fadmin%2Fleads%3Fstatus%3Dnew'))
  })

  it('reports a failure and asks again on Try again (AC-9)', async () => {
    let failing = true
    const leads = leadsHandler(() =>
      failing ? apiError(500, 'Internal server error') : HttpResponse.json(leadList([leadItem()])),
    )
    server.use(leads.handler)
    const { result } = renderHookWithQuery(() => useLeadInbox(DEFAULT_INBOX))
    await waitFor(() => expect(result.current.list.status).toBe('error'))

    failing = false
    act(() => result.current.retry())

    await waitFor(() => expect(result.current.list.status).toBe('ready'))
  })
})
