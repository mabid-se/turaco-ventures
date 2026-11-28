import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import LegalPage from '@/app/(public)/_components/LegalPage'

const SECTIONS = [
  { id: 'first', heading: 'First rule', content: <p>Read this first.</p> },
  { id: 'second', heading: 'Second rule', content: <p>Then this.</p> },
]

const renderPage = () =>
  render(
    <LegalPage
      title="Terms and conditions"
      crumb="Terms"
      intro="The rules for trips."
      updatedOn="2026-05-12"
      sections={SECTIONS}
    />,
  )

describe('LegalPage (spec M1-07 AC-9, AC-10)', () => {
  it('shows the band with breadcrumb, h1 and the last updated date it is given (spec M2-10-11 AC-8)', () => {
    renderPage()

    const band = screen.getByRole('region', { name: 'Terms and conditions' })
    const breadcrumb = within(band).getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumb).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(within(breadcrumb).getByText('Terms')).toHaveAttribute('aria-current', 'page')
    expect(within(band).getByRole('heading', { level: 1, name: 'Terms and conditions' })).toBeInTheDocument()
    expect(within(band).getByText('The rules for trips.')).toBeInTheDocument()
    expect(within(band).getByText('Last updated: May 12th, 2026')).toBeInTheDocument()
  })

  it('links On this page to every section', () => {
    renderPage()

    const nav = screen.getByRole('navigation', { name: 'On this page' })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['First rule', '#first'],
      ['Second rule', '#second'],
      ['Questions?', '#questions'],
    ])
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => [heading.textContent, heading.id])).toEqual([
      ['First rule', 'first'],
      ['Second rule', 'second'],
      ['Questions?', 'questions'],
    ])
    expect(screen.getByText('Read this first.')).toBeInTheDocument()
  })

  it('shows the Questions block with WhatsApp, the only tel: link and the email', () => {
    renderPage()

    const block = screen.getByRole('region', { name: 'Questions?' })
    expect(within(block).getByRole('link', { name: 'WhatsApp +92 305 3554532' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
    expect(within(block).getByRole('link', { name: 'Call +92 330 5978097' })).toHaveAttribute(
      'href',
      'tel:+923305978097',
    )
    expect(within(block).getByRole('link', { name: 'turacoventures@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:turacoventures@gmail.com',
    )
    expect(
      within(block).getByText('D17, Sir Syed Street, Iqbal Boulevard, Sector D, DHA Phase II, Islamabad, Pakistan'),
    ).toBeInTheDocument()
    const telLinks = screen.getAllByRole('link').filter((link) => link.getAttribute('href')?.startsWith('tel:'))
    expect(telLinks).toHaveLength(1)
  })
})
