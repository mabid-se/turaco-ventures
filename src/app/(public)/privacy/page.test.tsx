import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DEFAULT_OG_IMAGE } from '@/lib/seo'

import PrivacyPage, { metadata } from './page'

describe('Privacy page (spec M1-07 AC-9)', () => {
  it('exports the privacy metadata', () => {
    expect(metadata.title).toBe('Privacy Policy | Turaco Ventures')
    expect(metadata.description).toBe(
      'How Turaco Ventures collects, uses and protects details you send with a quote request, a message or your account, and how to ask us to change or delete them.',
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

  it('shows the day the owner approved the privacy text (spec M9-03 AC-10, January 1st, 2027)', () => {
    render(<PrivacyPage />)

    expect(screen.getByText('Last updated: January 1st, 2027')).toBeInTheDocument()
  })

  it('says staff may save a person in Google Contacts, and for how long (spec M9-03 AC-10)', () => {
    render(<PrivacyPage />)

    const region = (name: string) => within(screen.getByRole('region', { name }))
    expect(
      region('Who sees your details').getByText(
        'Google Contacts, in our company account, where our team may save your name, phone number and email so we know who is calling or writing, and to keep track of our leads for the follow-up.',
      ),
    ).toBeInTheDocument()
    expect(
      region('How long we keep your details').getByText(
        'your entry in our Google Contacts: until you ask us to delete it;',
      ),
    ).toBeInTheDocument()
  })

  it('explains the privacy choice and the Privacy choices link (spec M7-10 AC-9, Q1 B)', () => {
    render(<PrivacyPage />)

    const cookies = within(screen.getByRole('region', { name: 'Cookies and spam protection' }))
    expect(
      cookies.getByText(
        'If you visit from the European Union, the European Economic Area, the United Kingdom or Switzerland, we ask before we count your visit. If you say no, we do not count it. To change your choice, use the "Privacy choices" link at the bottom of any page. Wherever you are, you can say no from that link.',
      ),
    ).toBeInTheDocument()
  })

  it('explains the visitor log in each section it touches (spec M7-08 AC-10)', () => {
    render(<PrivacyPage />)

    const region = (name: string) => within(screen.getByRole('region', { name }))
    expect(
      region('What we collect').getByText(
        'each visit to this website: the date and time, your internet address (IP address), the country, province and city it points to (an estimate we look up on our own server, using data from DB-IP), the first page you opened, the website or ad that sent you, and your type of browser and device. If you are signed in, we link the visit to your account;',
      ),
    ).toBeInTheDocument()
    expect(
      region('How we use your details').getByText('to see which pages and ads bring visitors to us;'),
    ).toBeInTheDocument()
    expect(
      region('How we use your details').getByText('to protect this website from anyone who floods it with requests;'),
    ).toBeInTheDocument()
    expect(
      region('Who sees your details').getByText(
        'visit records and blocked addresses: only our admins. We look up the location on our own server, so your internet address is not sent to anyone for this;',
      ),
    ).toBeInTheDocument()
    const cookies = screen.getByRole('region', { name: 'Cookies and spam protection' })
    expect(
      within(cookies).getByText(
        'We count visits ourselves. When you open this website, your browser keeps a random visit number until you close the browser or have not opened a page for 30 minutes, so one visit is counted once. We use no outside analytics or advertising trackers.',
      ),
    ).toBeInTheDocument()
    expect(within(cookies).queryByText(/We will update this page before we add any/)).toBeNull()
    expect(
      region('How long we keep your details').getByText(
        'records of visits and of refused requests: kept permanently, for long-term visitor numbers and security;',
      ),
    ).toBeInTheDocument()
  })

  it('explains refused requests and blocked addresses (spec M7-09 AC-9)', () => {
    render(<PrivacyPage />)

    expect(
      within(screen.getByRole('region', { name: 'What we collect' })).getByText(
        'requests we refuse: when our server refuses a request (for example too many requests in a short time, or a failed spam check), we record the time, your internet address and its estimated location, and the page. An address that keeps being refused may be blocked for a while;',
      ),
    ).toBeInTheDocument()
  })

  it('names Gmail for account emails (spec M2-10-11 AC-1)', () => {
    render(<PrivacyPage />)

    const sees = screen.getByRole('region', { name: 'Who sees your details' })
    expect(
      within(sees).getByText(
        'WhatsApp (Meta) and Gmail (Google), when you message or email us, and for the emails we send about your account, such as confirming your email or resetting your password;',
      ),
    ).toBeInTheDocument()
    expect(within(sees).queryByText('WhatsApp (Meta) and Gmail (Google), when you message or email us.')).toBeNull()
  })

  it('says error reports go to Sentry (spec M7-03 AC-9)', () => {
    render(<PrivacyPage />)

    const sees = screen.getByRole('region', { name: 'Who sees your details' })
    expect(
      within(sees).getByText(
        'When a page on this website fails, we send a technical error report to Sentry, our error-tracking service. It holds the page and the error, never your name, phone number or email.',
      ),
    ).toBeInTheDocument()
  })

  it('says what Google and Facebook sign-in gives us (spec M2-10-11 AC-2)', () => {
    render(<PrivacyPage />)

    const collect = screen.getByRole('region', { name: 'What we collect' })
    expect(
      within(collect).getByText(
        'if you sign in with Google or Facebook, we receive your name, email address and profile picture from them.',
      ),
    ).toBeInTheDocument()
  })

  it('lists the account and sign-in details (spec M2-10-11 AC-3)', () => {
    render(<PrivacyPage />)

    const collect = screen.getByRole('region', { name: 'What we collect' })
    expect(
      within(collect).getByText(
        'On this website we collect what you type into our forms and, if you create an account, what your account needs:',
      ),
    ).toBeInTheDocument()
    expect(
      within(collect).getByText(
        'your account, if you create one: your name, email address, password and, if you add it, your phone number. We keep your password only in a scrambled form that cannot be turned back into the password;',
      ),
    ).toBeInTheDocument()
    expect(
      within(collect).getByText(
        'when you sign in: the time, your internet address (IP address) and your type of browser and device, to keep your account safe;',
      ),
    ).toBeInTheDocument()
    expect(within(collect).queryByText(/only collect what you type into our forms/)).toBeNull()
  })

  it('explains the sign-in cookie (spec M2-10-11 AC-4)', () => {
    render(<PrivacyPage />)

    const cookies = screen.getByRole('region', { name: 'Cookies and spam protection' })
    expect(
      within(cookies).getByText(
        'When you sign in, we keep a sign-in cookie in your browser so you stay signed in. Your account needs it to work, and it is removed when you sign out.',
      ),
    ).toBeInTheDocument()
    expect(within(cookies).getByText(/no outside analytics or advertising trackers/)).toBeInTheDocument()
  })

  it('says how long the account is kept (spec M2-10-11 AC-5)', () => {
    render(<PrivacyPage />)

    const keep = screen.getByRole('region', { name: 'How long we keep your details' })
    expect(
      within(keep)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual([
      'a request that does not become a booking: up to 2 years, then we delete it;',
      'a booking, its payments and the signed undertaking form with the ID copy: as long as our accounts and the law need them;',
      'your account and its sign-in records: until you ask us to delete it;',
      'your entry in our Google Contacts: until you ask us to delete it;',
      'records of visits and of refused requests: kept permanently, for long-term visitor numbers and security;',
      'sooner if you ask us, where the law allows.',
    ])
  })
})
