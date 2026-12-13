import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CALL_LINK, WHATSAPP_LINK } from '@/lib/constants'
import MaintenancePage, { dynamic, metadata } from './page'

describe('maintenance page (spec M7-04 AC-6 to AC-8)', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('AC-6 says the site is being improved and offers WhatsApp and a call', () => {
    vi.stubEnv('MAINTENANCE_MODE', 'on')
    render(<MaintenancePage />)

    expect(screen.getByText('Planned maintenance')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'We are making a few improvements' })).toBeInTheDocument()
    expect(screen.getByText(/Please check back soon\./)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'WhatsApp +92 305 3554532' })).toHaveAttribute('href', WHATSAPP_LINK)
    expect(screen.getByRole('link', { name: 'Call or WhatsApp +92 330 5978097' })).toHaveAttribute('href', CALL_LINK)
    expect(screen.queryByRole('link', { name: /home/i })).not.toBeInTheDocument()
  })

  it('AC-7 is kept out of search and reads the setting on every request', () => {
    expect(metadata.robots).toEqual({ index: false, follow: false })
    expect(metadata.title).toBe('Back soon | Turaco Ventures')
    expect(dynamic).toBe('force-dynamic')
  })

  it('AC-8 answers 404 when maintenance is off', () => {
    vi.stubEnv('MAINTENANCE_MODE', 'off')

    expect(() => MaintenancePage()).toThrow(expect.objectContaining({ digest: expect.stringContaining('404') }))
  })
})
