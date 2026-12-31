import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { leadDetail } from '@/test/handlers/lead-detail'

import { ContactCard } from './LeadFacts'

describe('ContactCard, the customer account row (spec M5-06b AC-1)', () => {
  it('shows the linked account name and email', () => {
    render(<ContactCard lead={leadDetail()} />)

    const contact = within(screen.getByRole('region', { name: 'Contact' }))
    expect(contact.getByText('Customer account')).toBeInTheDocument()
    expect(contact.getByText('Hamza Iqbal')).toBeInTheDocument()
    expect(contact.getAllByText('hamza.iqbal@example.com')).toHaveLength(2)
  })

  it('says "Not linked yet" without an account', () => {
    render(<ContactCard lead={leadDetail({ account: null })} />)

    const contact = within(screen.getByRole('region', { name: 'Contact' }))
    expect(contact.getByText('Customer account')).toBeInTheDocument()
    expect(contact.getByText('Not linked yet')).toBeInTheDocument()
  })
})

describe('ContactCard, the profession (spec M9-11 AC-5)', () => {
  it('shows the profession after "Lives in"', () => {
    render(<ContactCard lead={leadDetail({ profession: 'Teacher' })} />)

    const terms = screen.getAllByRole('term').map((term) => term.textContent)
    expect(terms).toEqual(['Phone', 'Email', 'Lives in', 'Profession', 'Customer account'])
    expect(screen.getByText('Teacher')).toBeInTheDocument()
  })

  it('has no such line without one', () => {
    render(<ContactCard lead={leadDetail()} />)

    expect(screen.queryByText('Profession')).not.toBeInTheDocument()
  })
})
