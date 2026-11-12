import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import ContactDetails from './ContactDetails'

// The "Talk to us" list items, one per company number.
const numberItems = () => {
  const card = screen.getByRole('heading', { level: 2, name: 'Talk to us' })
  const list = screen.getAllByRole('list').find((element) => card.compareDocumentPosition(element) & 4)
  const items = within(list as HTMLElement).getAllByRole('listitem')
  return [items[0] as HTMLElement, items[1] as HTMLElement] as const
}

describe('ContactDetails (spec M1-02 AC-3)', () => {
  it('links the WhatsApp-only number to wa.me only', () => {
    render(<ContactDetails />)

    const aside = screen.getByRole('complementary', { name: 'Contact details' })
    const [whatsappOnly] = numberItems()
    expect(within(whatsappOnly).getByText('+92 305 3554532')).toBeInTheDocument()
    expect(within(whatsappOnly).getByText('WhatsApp', { selector: 'p' })).toBeInTheDocument()
    expect(within(whatsappOnly).getByRole('link', { name: 'WhatsApp +92 305 3554532' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
    expect(within(whatsappOnly).getAllByRole('link')).toHaveLength(1)
    const telLinks = within(aside)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))
      .filter((href) => href?.startsWith('tel:'))
    expect(telLinks).toEqual(['tel:+923305978097'])
  })

  it('links the call number to WhatsApp and tel:', () => {
    render(<ContactDetails />)

    const [, callNumber] = numberItems()
    expect(within(callNumber).getByText('+92 330 5978097')).toBeInTheDocument()
    expect(within(callNumber).getByText('Call or WhatsApp')).toBeInTheDocument()
    expect(within(callNumber).getByRole('link', { name: 'WhatsApp +92 330 5978097' })).toHaveAttribute(
      'href',
      'https://wa.me/923305978097',
    )
    expect(within(callNumber).getByRole('link', { name: 'Call +92 330 5978097' })).toHaveAttribute(
      'href',
      'tel:+923305978097',
    )
  })

  it('shows the social links and the office address', () => {
    render(<ContactDetails />)

    expect(screen.getByRole('heading', { level: 2, name: 'Follow us' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Facebook\s*turacoventures\.pk/ })).toHaveAttribute(
      'href',
      'https://www.facebook.com/turacoventures.pk',
    )
    expect(screen.getByRole('link', { name: /Instagram\s*@turacoventures\.pk/ })).toHaveAttribute(
      'href',
      'https://www.instagram.com/turacoventures.pk',
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Office' })).toBeInTheDocument()
    expect(
      screen.getByText('D17, Sir Syed Street, Iqbal Boulevard, Sector D, DHA Phase II, Islamabad, Pakistan'),
    ).toBeInTheDocument()
  })

  it('links to the quote form', () => {
    render(<ContactDetails />)

    expect(screen.getByRole('heading', { level: 2, name: 'Looking for a price?' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Request a quote' })).toHaveAttribute('href', '/request-quote')
  })
})
