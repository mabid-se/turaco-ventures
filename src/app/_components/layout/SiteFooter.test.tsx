import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CURRENT_YEAR } from '@/lib/constants'

import { SiteFooter } from './SiteFooter'

function linksOf(name: string) {
  return within(screen.getByRole('navigation', { name }))
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')])
}

describe('SiteFooter', () => {
  it('renders explore and company navs', () => {
    render(<SiteFooter />)

    expect(linksOf('Explore')).toEqual([
      ['Destinations', '/destinations'],
      ['Trips', '/trips'],
      ['Hotels', '/hotels'],
      ['Transport', '/transport'],
    ])
    expect(linksOf('Company')).toEqual([
      ['About us', '/about'],
      ['Contact', '/contact'],
      ['Request a quote', '/request-quote'],
    ])
  })

  it('renders the logo, tel links, address and social names', () => {
    render(<SiteFooter />)

    expect(screen.getByRole('img', { name: 'Turaco Ventures: Mountains are calling you' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '+92 305 3554532' })).toHaveAttribute('href', 'tel:+923053554532')
    expect(screen.getByRole('link', { name: '+92 330 5978097' })).toHaveAttribute('href', 'tel:+923305978097')
    expect(
      screen.getByText('D17, Sir Syed Street, Iqbal Boulevard, Sector D, DHA Phase II, Islamabad, Pakistan'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Turaco Ventures on Facebook' })).toHaveAttribute(
      'href',
      'https://www.facebook.com/turacoventures.pk',
    )
    expect(screen.getByRole('link', { name: 'Turaco Ventures on Instagram' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/turacoventures.pk',
    )
  })

  it('renders the year line with privacy and terms', () => {
    render(<SiteFooter />)

    expect(screen.getByText(`© ${CURRENT_YEAR} Turaco Ventures. All prices in PKR.`)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms')
  })
})
