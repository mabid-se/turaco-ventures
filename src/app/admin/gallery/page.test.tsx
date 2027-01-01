import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { galleryPhoto, mediaDetail, mediaFileHandler, mediaListHandler, queriesOf } from '@/test/handlers/gallery'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'

import GalleryPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

const open = (search: Record<string, string> = {}) => GalleryPage({ searchParams: Promise.resolve(search) })
const signInAs = (role: Parameters<typeof staffUser>[0]) =>
  server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/gallery (spec M9-04 AC-2, AC-10)', () => {
  it('is titled Gallery', () => {
    expect(metadata.title).toBe('Gallery | Turaco Ventures')
  })

  it('reads the search, filters, page and open file from the address', async () => {
    signInAs('admin')
    const list = mediaListHandler()
    server.use(list.handler, mediaFileHandler(() => HttpResponse.json(mediaDetail(galleryPhoto()))).handler)

    renderWithQuery(await open({ q: 'Hunza', type: 'photo', used: 'true', page: '2', id: galleryPhoto().id }))

    await waitFor(() => expect(queriesOf(list.requests)).toEqual(['page=2&search=Hunza&type=photo&used=true']))
    expect(await screen.findByRole('dialog', { name: 'File' })).toBeInTheDocument()
  })

  it.each(['super_admin', 'admin', 'operations'] as const)('opens for %s', async (role) => {
    signInAs(role)
    server.use(mediaListHandler().handler)

    renderWithQuery(await open())

    expect(screen.getByRole('heading', { level: 1, name: 'Gallery' })).toBeInTheDocument()
  })

  it.each(['sales', 'accounts'] as const)('sends %s to /403', async (role) => {
    signInAs(role)

    expect(await redirectTarget(open())).toBe('/403')
  })
})
