import { render, screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { customerUser, meHandler, meUnauthorized, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { redirectTarget, SESSION_COOKIE, setRequestCookie, setRequestPath } from '@/test/server-request'
import AccountLayout, { metadata } from './layout'

vi.mock('next/headers', () => import('@/test/server-request'))

afterEach(() => {
  setRequestCookie('')
  setRequestPath('')
})

const open = () => AccountLayout({ children: <p>Account page</p> })

describe('/account layout (spec M2-03 AC-1, AC-8, AC-9)', () => {
  it('keeps every account page out of search', () => {
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it.each([
    ['a customer', customerUser],
    ['staff', staffUser('accounts')],
  ])('renders the page for %s, with no role check', async (_, user) => {
    setRequestCookie(SESSION_COOKIE)
    server.use(meHandler(() => HttpResponse.json(user)).handler)

    render(await open())

    expect(screen.getByText('Account page')).toBeInTheDocument()
  })

  it('sends a stale session to /login with the page as next', async () => {
    setRequestCookie(SESSION_COOKIE)
    setRequestPath('/account/profile')
    server.use(meHandler(meUnauthorized).handler)

    expect(await redirectTarget(open())).toBe('/login?next=%2Faccount%2Fprofile')
  })
})
