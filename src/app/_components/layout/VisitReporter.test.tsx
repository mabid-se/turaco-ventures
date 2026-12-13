import { render, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { reportVisitHandler } from '@/test/handlers/visits'
import { server } from '@/test/msw/server'

import VisitReporter from './VisitReporter'

vi.mock('next/navigation', () => ({ usePathname: () => '/trips/hunza-valley' }))
beforeEach(() => window.history.replaceState(null, '', '/trips/hunza-valley'))
afterEach(() => {
  document.cookie = 'turaco_visit=; Max-Age=0; Path=/'
  window.history.replaceState(null, '', '/')
})

describe('VisitReporter (spec M7-08 AC-6, AC-9)', () => {
  it('reports the page it is on and shows nothing', async () => {
    const report = reportVisitHandler()
    server.use(report.handler)

    const { container } = render(<VisitReporter />)

    await waitFor(() => expect(report.requests).toHaveLength(1))
    expect(await report.requests[0]!.json()).toMatchObject({ path: '/trips/hunza-valley' })
    expect(container).toBeEmptyDOMElement()
  })
})
