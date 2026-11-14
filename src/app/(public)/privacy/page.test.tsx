import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DEFAULT_OG_IMAGE } from '@/lib/seo'

import PrivacyPage, { metadata } from './page'

describe('Privacy page (spec M1-07 AC-9)', () => {
  it('exports the privacy metadata', () => {
    expect(metadata.title).toBe('Privacy Policy | Turaco Ventures')
    expect(metadata.description).toBe(
      'How Turaco Ventures collects, uses and protects the details you send with a quote request or a message, and how to ask us to change or delete them.',
    )
    expect(metadata.alternates?.canonical).toBe('/privacy')
    expect(metadata.openGraph).toMatchObject({ url: '/privacy', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.robots).toBeUndefined()
  })

  it('renders every privacy section heading', () => {
    render(<PrivacyPage />)

    expect(screen.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'Who we are',
      'What we collect',
      'How we use your details',
      'Who sees your details',
      'Cookies and spam protection',
      'How long we keep your details',
      'Your choices',
      'Children',
      'Changes to this policy',
      'Questions?',
    ])
  })

  it('says what is collected, how long it is kept and how offers stop', () => {
    render(<PrivacyPage />)

    const collect = screen.getByRole('region', { name: 'What we collect' })
    expect(within(collect).getByText(/copy of your CNIC/)).toBeInTheDocument()
    expect(within(collect).getByText(/no card or bank details/)).toBeInTheDocument()
    const keep = screen.getByRole('region', { name: 'How long we keep your details' })
    expect(within(keep).getByText(/up to 2 years/)).toBeInTheDocument()
    const use = screen.getByRole('region', { name: 'How we use your details' })
    expect(within(use).getByText(/STOP/)).toBeInTheDocument()
    const choices = screen.getByRole('region', { name: 'Your choices' })
    expect(within(choices).getByRole('link', { name: 'turacoventures@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:turacoventures@gmail.com',
    )
  })
})
