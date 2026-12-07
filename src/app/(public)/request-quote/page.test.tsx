import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DEFAULT_OG_IMAGE } from '@/lib/seo'
import { hotels } from '@/test/handlers/listings'
import { naranListTrip, quoteOptions } from '@/test/handlers/quote'
import { renderWithQuery } from '@/test/render'

import QuoteFormCard from './_components/QuoteFormCard'
import QuoteHeader from './_components/QuoteHeader'
import QuoteHelp from './_components/QuoteHelp'
import { metadata, revalidate } from './page'

describe('Request a quote page (spec M1-06 AC-1)', () => {
  it('exports the title, description and canonical URL, is indexable and refreshes every five minutes', () => {
    // Spec M1-07 AC-11: the search title and description; AC-1, AC-2: the sharing card with the default image.
    expect(metadata.title).toBe('Get a Free Tour Quote in PKR | Turaco Ventures')
    expect(metadata.description).toBe(
      'Tell us your trip, hotel or transport plans and get a free quote in PKR on WhatsApp or by phone. Two minutes, no account, no payment.',
    )
    expect(metadata.alternates?.canonical).toBe('/request-quote')
    expect(metadata.openGraph).toMatchObject({ type: 'website', url: '/request-quote', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.robots).toBeUndefined()
    expect(revalidate).toBe(300)
  })

  it('shows the band with breadcrumb, h1 and intro', () => {
    render(<QuoteHeader />)

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumb).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(within(breadcrumb).getByText('Request a quote')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { level: 1, name: 'Request a quote' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Four short steps, about a minute. No account and no payment. One of our team calls or messages you back.',
      ),
    ).toBeInTheDocument()
  })

  it('shows the help column with WhatsApp and the call link', () => {
    render(<QuoteHelp />)

    const help = screen.getByRole('complementary', { name: 'Help' })
    expect(within(help).getByRole('heading', { name: 'What happens next' })).toBeInTheDocument()
    expect(
      within(help)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual([
      '1We read your requestA real person, not a bot.',
      '2We check hotels and transportFor your dates and group size.',
      '3You get a quote in PKROn WhatsApp or by phone. No payment until you confirm.',
    ])
    expect(within(help).getByRole('heading', { name: 'Prefer to talk?' })).toBeInTheDocument()
    expect(within(help).getByRole('link', { name: 'WhatsApp +92 305 3554532' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
    expect(within(help).getByRole('link', { name: 'Call +92 330 5978097' })).toHaveAttribute(
      'href',
      'tel:+923305978097',
    )
    const telLinks = within(help)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('tel:'))
    expect(telLinks).toHaveLength(1)
  })
})

describe('Request a quote page form (spec M4-07 AC-9)', () => {
  const showWith = (query: string) =>
    renderWithQuery(<QuoteFormCard options={quoteOptions} params={new URLSearchParams(query)} isProduction={false} />)

  it('shows the quick quote filled in from the link', () => {
    showWith(`need=trip&trip=${naranListTrip.slug}`)
    expect(screen.getByRole('region', { name: 'Quote request form' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Which trip' })).toHaveTextContent(naranListTrip.title)
  })

  it('opens on the hotel from the link, and empty without one', () => {
    showWith(`need=hotel&hotel=${hotels[0]!.id}`)
    expect(screen.getByRole('combobox', { name: 'Which hotel' })).toHaveTextContent(hotels[0]!.name)
  })

  it('starts on "A trip" with nothing chosen when the link has no item', () => {
    showWith('')
    expect(screen.getByRole('radio', { name: /A trip/ })).toBeChecked()
    expect(screen.getByRole('combobox', { name: 'Which trip' })).toHaveTextContent('Choose a trip')
  })
})
