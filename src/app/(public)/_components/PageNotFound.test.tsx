import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { WHATSAPP_LINK } from '@/lib/constants'
import PageNotFound from './PageNotFound'

describe('public 404 (spec M7-04 AC-1)', () => {
  it('says the page is missing and offers Home, trips and WhatsApp', () => {
    render(<PageNotFound />)

    expect(screen.getByText('Error 404')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'We could not find this page' })).toBeInTheDocument()
    expect(screen.getByText(/The link may be old or mistyped\./)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'See our trips' })).toHaveAttribute('href', '/trips')
    expect(screen.getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute('href', WHATSAPP_LINK)
  })
})
