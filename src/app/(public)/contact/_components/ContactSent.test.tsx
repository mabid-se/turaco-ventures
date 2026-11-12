import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import ContactSent from './ContactSent'

describe('ContactSent (spec M1-02 AC-7)', () => {
  it('thanks the visitor, focuses the heading and says where we reply', () => {
    render(<ContactSent sentTo={{ preferredContact: 'whatsapp', phone: '+92 300 1234567' }} onSendAnother={vi.fn()} />)

    const status = screen.getByRole('status')
    const heading = screen.getByRole('heading', { level: 2, name: 'Thank you, we have your message' })
    expect(status).toContainElement(heading)
    expect(heading).toHaveFocus()
    expect(screen.getByText('We will reply on WhatsApp at +92 300 1234567.')).toBeInTheDocument()
  })

  it('says we will call when Call was chosen', () => {
    render(<ContactSent sentTo={{ preferredContact: 'call', phone: '+44 7700 900123' }} onSendAnother={vi.fn()} />)

    expect(screen.getByText('We will call you at +44 7700 900123.')).toBeInTheDocument()
  })

  it('offers a quote request, another message and the trips', async () => {
    const onSendAnother = vi.fn()
    render(
      <ContactSent sentTo={{ preferredContact: 'whatsapp', phone: '+92 300 1234567' }} onSendAnother={onSendAnother} />,
    )

    expect(screen.getByRole('link', { name: 'Request a quote' })).toHaveAttribute('href', '/request-quote')
    expect(screen.getByRole('link', { name: 'Browse trips' })).toHaveAttribute('href', '/trips')
    await userEvent.click(screen.getByRole('button', { name: 'Send another message' }))
    expect(onSendAnother).toHaveBeenCalledTimes(1)
  })
})
