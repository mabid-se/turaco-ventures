import { act, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { parseLeadInbox } from '@/lib/lead-inbox'
import { leadDetail, updateLeadHandler } from '@/test/handlers/lead-detail'
import { boardAnswer, leadItem, leadsHandler, manyLeads, newestLeads } from '@/test/handlers/leads'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'

import { useLeadBoard, useLeadMove } from './use-lead-board'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()

beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace } as unknown as ReturnType<typeof useRouter>)
})

const queryOf = (request: Request) => new URL(request.url).searchParams
const [hamza, mehwish, faisal] = newestLeads as [
  ReturnType<typeof leadItem>,
  ReturnType<typeof leadItem>,
  ReturnType<typeof leadItem>,
]

describe('useLeadBoard (spec M4-01)', () => {
  it('asks once per status in the filter, with the filters, sort and 20 a page (AC-2, AC-5)', async () => {
    const leads = leadsHandler(
      boardAnswer({ new: { leads: [hamza, mehwish], total: 24 }, in_discussion: { leads: [faisal] } }),
    )
    server.use(leads.handler)

    const state = parseLeadInbox(new URLSearchParams('view=board&q=Lahore&sort=name&order=asc&page=3&pageSize=50'))
    const { result } = renderHookWithQuery(() => useLeadBoard(state))

    await waitFor(() => expect(result.current.columns.every((column) => column.state === 'ready')).toBe(true))
    expect(result.current.columns.map((column) => column.status)).toEqual([
      'new',
      'in_discussion',
      'quoted',
      'postponed',
      'no_response',
    ])
    expect(leads.requests).toHaveLength(5)
    for (const request of leads.requests) {
      const query = queryOf(request)
      expect(query.getAll('status')).toHaveLength(1)
      expect([query.get('q'), query.get('sort'), query.get('order')]).toEqual(['Lahore', 'name', 'asc'])
      expect([query.get('page'), query.get('pageSize')]).toEqual(['1', '20'])
    }
    expect(result.current.columns[0]).toMatchObject({ total: 24, leads: [hamza, mehwish], hasMore: true })
    expect(result.current.columns[1]).toMatchObject({ total: 1, hasMore: false })
    expect(result.current.total).toBe(25)
  })

  it('adds the next 20 leads of one status (AC-6)', async () => {
    const quoted = manyLeads(45, 'quoted')
    const leads = leadsHandler(boardAnswer({ quoted: { leads: quoted } }))
    server.use(leads.handler)

    const { result } = renderHookWithQuery(() => useLeadBoard(parseLeadInbox(new URLSearchParams('status=quoted'))))
    await waitFor(() => expect(result.current.columns[0]?.leads).toHaveLength(20))

    act(() => result.current.showMore('quoted'))
    await waitFor(() => expect(result.current.columns[0]?.leads).toHaveLength(40))
    expect(queryOf(leads.requests.at(-1)!).get('page')).toBe('2')
    act(() => result.current.showMore('quoted'))
    await waitFor(() => expect(result.current.columns[0]?.leads).toHaveLength(45))
    expect(result.current.columns[0]?.hasMore).toBe(false)
  })

  it('marks only the failed status, and asks it again (AC-10)', async () => {
    let fail = true
    const answer = boardAnswer({ new: { leads: [hamza] }, quoted: { leads: [mehwish] } })
    const leads = leadsHandler((request) => {
      if (fail && queryOf(request).get('status') === 'quoted') return apiError(500, 'Something went wrong')
      return answer(request)
    })
    server.use(leads.handler)

    const { result } = renderHookWithQuery(() =>
      useLeadBoard(parseLeadInbox(new URLSearchParams('status=new&status=quoted'))),
    )
    await waitFor(() => expect(result.current.columns[1]?.state).toBe('error'))
    expect(result.current.columns[0]?.state).toBe('ready')

    fail = false
    act(() => result.current.retry('quoted'))
    await waitFor(() => expect(result.current.columns[1]?.state).toBe('ready'))
  })
})

describe('useLeadMove (spec M4-01 AC-8, AC-9, AC-11)', () => {
  const dropOf = (over: string | null, lead = hamza) =>
    ({ active: { id: lead.id, data: { current: { lead } } }, over: over && { id: over } }) as never

  it('sends only the new status and marks the lead busy until it answers (AC-8)', async () => {
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const update = updateLeadHandler(async () => {
      await gate
      return HttpResponse.json(leadDetail({ status: 'in_discussion' }))
    })
    server.use(update.handler)
    const { result } = renderHookWithQuery(() => useLeadMove())

    act(() => result.current.move(hamza, 'in_discussion'))
    await waitFor(() => expect(result.current.isMoving(hamza.id)).toBe(true))
    expect(result.current.isMoving(mehwish.id)).toBe(false)
    release()
    await waitFor(() => expect(result.current.isMoving(hamza.id)).toBe(false))
    expect(update.requests).toHaveLength(1)
    expect(await update.requests[0]!.json()).toEqual({ status: 'in_discussion' })
  })

  it('moves a lead dropped on another status, and nothing else (AC-11)', async () => {
    const update = updateLeadHandler()
    server.use(update.handler)
    const { result } = renderHookWithQuery(() => useLeadMove())

    act(() => result.current.onDragEnd(dropOf('new')))
    act(() => result.current.onDragEnd(dropOf(null)))
    act(() => result.current.onDragEnd(dropOf('quoted')))
    await waitFor(() => expect(update.requests).toHaveLength(1))
    expect(await update.requests[0]!.json()).toEqual({ status: 'quoted' })
  })

  it('sends a signed-out person to sign in (Error behavior)', async () => {
    server.use(updateLeadHandler(() => apiError(401, 'Sign in')).handler)
    window.history.replaceState(null, '', '/admin/leads?view=board')
    const { result } = renderHookWithQuery(() => useLeadMove())

    act(() => result.current.move(hamza, 'quoted'))
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?next=%2Fadmin%2Fleads%3Fview%3Dboard'))
    window.history.replaceState(null, '', '/')
  })

  it('answers no lead as no longer in the list (Error behavior)', async () => {
    server.use(
      updateLeadHandler(() => HttpResponse.json({ statusCode: 404, message: 'Lead not found' }, { status: 404 }))
        .handler,
    )
    const { result } = renderHookWithQuery(() => useLeadMove())

    act(() => result.current.move(hamza, 'quoted'))
    await waitFor(() => expect(result.current.isMoving(hamza.id)).toBe(false))
  })
})
