import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import ContactStrip from './ContactStrip'

describe('ContactStrip (spec M1-01 AC-9, AC-10)', () => {
  it('shows Request a quote and links the WhatsApp-only number to wa.me and the call number to tel:', () => {
    render(<ContactStrip />)

    const section = screen.getByRole('region', { name: 'Plan your trip with a real person' })
    expect(within(section).getByRole('link', { name: 'Request a quote' })).toHaveAttribute('href', '/request-quote')

    const links = within(within(section).getByRole('list')).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://wa.me/923053554532',
      'tel:+923305978097',
      'https://www.facebook.com/turacoventures.pk',
      'https://www.instagram.com/turacoventures.pk',
    ])
    expect(links[0]).toHaveAccessibleName('WhatsApp +92 305 3554532')
    expect(links[1]).toHaveAccessibleName('Call or WhatsApp +92 330 5978097')
    expect(links[2]).toHaveAccessibleName('Facebook turacoventures.pk')
    expect(links[3]).toHaveAccessibleName('Instagram @turacoventures.pk')
  })
})

describe('ContactStrip accessibility (spec M7-01 AC-7)', () => {
  it('says the same words it shows, so voice control can open each channel by its text', () => {
    render(<ContactStrip />)

    const links = within(within(screen.getByRole('region', { name: /real person/ })).getByRole('list')).getAllByRole(
      'link',
    )
    expect(links[2]).toHaveTextContent(/^Facebook turacoventures\.pk$/)
    expect(links[2]).not.toHaveAttribute('aria-label')
  })
})
