import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { naranDetail } from '@/test/handlers/destinations'

import DestinationHero from './DestinationHero'

const band = () => screen.getByRole('region', { name: 'Naran & Kaghan Valley' })

describe('DestinationHero (spec M1-03 AC-5)', () => {
  it('shows the breadcrumb, region, h1, summary and quote link', () => {
    render(<DestinationHero destination={naranDetail} departureLabel={null} bestMonths={null} />)

    const breadcrumb = within(band()).getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumb).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(within(breadcrumb).getByRole('link', { name: 'Destinations' })).toHaveAttribute('href', '/destinations')
    expect(within(breadcrumb).getByText('Naran & Kaghan Valley')).toHaveAttribute('aria-current', 'page')
    expect(within(band()).getByText('Khyber Pakhtunkhwa')).toBeInTheDocument()
    expect(within(band()).getByRole('heading', { level: 1, name: 'Naran & Kaghan Valley' })).toBeInTheDocument()
    expect(within(band()).getByText(naranDetail.summary)).toBeInTheDocument()
    expect(within(band()).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&destination=naran-kaghan-valley',
    )
    expect(within(band()).getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
  })

  it('shows only the chips that have a value', () => {
    const { rerender } = render(
      <DestinationHero destination={naranDetail} departureLabel="Every Thursday" bestMonths="May to September" />,
    )
    const chips = within(band()).getByRole('list', { name: 'At a glance' })
    expect(
      within(chips)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Best May to September', 'Every Thursday', '2 partner hotels'])

    rerender(<DestinationHero destination={{ ...naranDetail, hotels: [] }} departureLabel={null} bestMonths={null} />)
    expect(within(band()).queryByRole('list', { name: 'At a glance' })).not.toBeInTheDocument()
  })

  it('uses the first photo as the background and the navy band without photos', () => {
    const { rerender } = render(<DestinationHero destination={naranDetail} departureLabel={null} bestMonths={null} />)
    expect(within(band()).getByRole('img', { name: 'Saif-ul-Malook Lake' })).toBeInTheDocument()

    rerender(<DestinationHero destination={{ ...naranDetail, images: [] }} departureLabel={null} bestMonths={null} />)
    expect(within(band()).queryByRole('img')).not.toBeInTheDocument()
  })
})
