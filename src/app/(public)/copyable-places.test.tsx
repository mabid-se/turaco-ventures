import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import ContactStrip from '@/app/(public)/_components/ContactStrip'
import ContactDetails from '@/app/(public)/contact/_components/ContactDetails'
import QuoteHelp from '@/app/(public)/request-quote/_components/QuoteHelp'
import SiteFooter from '@/app/_components/layout/SiteFooter'
import { CALL_NUMBER, CONTACT_NUMBERS, OFFICE_ADDRESS, WHATSAPP_NUMBER } from '@/lib/constants'
import { renderWithQuery } from '@/test/render'

import PublicLayout from './layout'

describe('places that stay copyable (spec M9-07 AC-2, Q1 A)', () => {
  it("the footer's numbers and address", () => {
    render(<SiteFooter />)
    for (const { display } of CONTACT_NUMBERS) expect(screen.getByText(display)).toHaveClass('select-text')
    expect(screen.getByText(OFFICE_ADDRESS)).toHaveClass('select-text')
  })

  it("the contact page's numbers and address", () => {
    render(<ContactDetails />)
    for (const { display } of CONTACT_NUMBERS) expect(screen.getByText(display)).toHaveClass('select-text')
    expect(screen.getByText(OFFICE_ADDRESS)).toHaveClass('select-text')
  })

  it("the home page's numbers", () => {
    render(<ContactStrip />)
    for (const { display } of CONTACT_NUMBERS) expect(screen.getByText(display)).toHaveClass('select-text')
  })

  it("the quote form's numbers", () => {
    render(<QuoteHelp />)
    expect(screen.getByText(`WhatsApp ${WHATSAPP_NUMBER}`)).toHaveClass('select-text')
    expect(screen.getByText(`Call ${CALL_NUMBER}`)).toHaveClass('select-text')
  })
})

describe('the public frame (spec M9-07 AC-1, AC-6, AC-8)', () => {
  it('holds the guard, hidden from screen readers', async () => {
    renderWithQuery(await PublicLayout({ children: <h1>Page</h1> }))

    const mark = screen.getByTestId('copy-guard')
    expect(mark).toHaveAttribute('data-copying', 'blocked')
    expect(mark).not.toBeVisible()
    expect(screen.getByRole('heading', { name: 'Page' })).toBeInTheDocument()
  })
})
