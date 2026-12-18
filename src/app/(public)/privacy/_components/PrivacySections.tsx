import { LEGAL_LINK, LEGAL_LIST, type LegalSection } from '@/app/(public)/_components/LegalPage'
import { CONTACT_EMAIL, OFFICE_ADDRESS, TERMS_PAGE_LINK } from '@/lib/constants'
import Link from 'next/link'

/** The day the owner approved the privacy text, shown as "Last updated" (spec M2-10-11 AC-7). */
export const PRIVACY_UPDATED_ON = '2026-12-18'

/**
 * The privacy policy text (spec M1-07 AC-9, privacy outline; Decisions Q1 and Q3), drafted in plain English for the
 * owner to approve; accounts, account emails and social sign-in added by spec M2-10-11; the visitor log by spec M7-08
 * and refused requests by spec M7-09 (`docs/reference/privacy-policy-drafts.md` section 2); the privacy choice by spec
 * M7-10 (section 3). Change PRIVACY_UPDATED_ON
 * whenever this text changes.
 */
export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'who-we-are',
    heading: 'Who we are',
    content: (
      <p>
        Turaco Ventures is a tour company based at {OFFICE_ADDRESS}. We plan group tours, custom trips, hotels and
        transport across Pakistan. In this policy &quot;we&quot; and &quot;us&quot; means Turaco Ventures.
      </p>
    ),
  },
  {
    id: 'what-we-collect',
    heading: 'What we collect',
    content: (
      <>
        <p>
          On this website we collect what you type into our forms and, if you create an account, what your account
          needs:
        </p>
        <ul className={LEGAL_LIST}>
          <li>
            the quote request form and the hotel and vehicle quote forms: your name, phone number, how you prefer to be
            contacted, email (optional), city, travel dates, number of travellers, what you need and your notes;
          </li>
          <li>the contact form: your name, phone number, how you prefer to be contacted, email, city and message;</li>
          <li>
            your account, if you create one: your name, email address, password and, if you add it, your phone number.
            We keep your password only in a scrambled form that cannot be turned back into the password;
          </li>
          <li>
            when you sign in: the time, your internet address (IP address) and your type of browser and device, to keep
            your account safe;
          </li>
          <li>
            if you sign in with Google or Facebook, we receive your name, email address and profile picture from them.
          </li>
          <li>
            each visit to this website: the date and time, your internet address (IP address), the country, province and
            city it points to (an estimate we look up on our own server, using data from DB-IP), the first page you
            opened, the website or ad that sent you, and your type of browser and device. If you are signed in, we link
            the visit to your account;
          </li>
          <li>
            requests we refuse: when our server refuses a request (for example too many requests in a short time, or a
            failed spam check), we record the time, your internet address and its estimated location, and the page. An
            address that keeps being refused may be blocked for a while;
          </li>
        </ul>
        <p>We never ask for and do not keep any payment information on this website: no card or bank details.</p>
        <p>
          When you travel with us, you sign an undertaking form at the start of the trip with your thumb impression and
          a copy of your CNIC (or B-form or passport), as our{' '}
          <Link className={LEGAL_LINK} href={TERMS_PAGE_LINK}>
            terms and conditions
          </Link>{' '}
          require.
        </p>
      </>
    ),
  },
  {
    id: 'how-we-use',
    heading: 'How we use your details',
    content: (
      <>
        <ul className={LEGAL_LIST}>
          <li>to reply to you on WhatsApp or by phone, as you chose;</li>
          <li>to prepare your quote and arrange your trip, hotel or transport;</li>
          <li>to know who is travelling and to keep the group safe (the copy of your ID);</li>
          <li>to see which pages and ads bring visitors to us;</li>
          <li>to protect this website from anyone who floods it with requests;</li>
          <li>to stop spam and repeated requests on our forms.</li>
        </ul>
        <p>We never sell or rent your details to anyone.</p>
        <p>
          We may send you news of new trips on WhatsApp after you have asked us for a quote. Reply STOP at any time and
          we will not message you about offers again.
        </p>
      </>
    ),
  },
  {
    id: 'who-sees',
    heading: 'Who sees your details',
    content: (
      <>
        <ul className={LEGAL_LIST}>
          <li>our own team, to answer you and run your trip;</li>
          <li>
            visit records and blocked addresses: only our admins. We look up the location on our own server, so your
            internet address is not sent to anyone for this;
          </li>
          <li>
            the hotel or transport company of a booking you confirm, and only what they need, for example the names of
            the guests for a hotel check-in;
          </li>
          <li>the police or other authorities, when the law requires it;</li>
          <li>
            the services that run this website: Vercel (the website), Render (our server), Neon (our database) and
            Cloudflare Turnstile (the spam check on our forms);
          </li>
          <li>
            WhatsApp (Meta) and Gmail (Google), when you message or email us, and for the emails we send about your
            account, such as confirming your email or resetting your password.
          </li>
        </ul>
        <p>
          When a page on this website fails, we send a technical error report to Sentry, our error-tracking service. It
          holds the page and the error, never your name, phone number or email.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    heading: 'Cookies and spam protection',
    content: (
      <>
        <p>
          We count visits ourselves. When you open this website, your browser keeps a random visit number until you
          close the browser or have not opened a page for 30 minutes, so one visit is counted once. We use no outside
          analytics or advertising trackers.
        </p>
        <p>
          If you visit from the European Union, the European Economic Area, the United Kingdom or Switzerland, we ask
          before we count your visit. If you say no, we do not count it. To change your choice, use the &quot;Privacy
          choices&quot; link at the bottom of any page. Wherever you are, you can say no from that link.
        </p>
        <p>
          Our forms use Cloudflare Turnstile, which checks your browser to tell people from bots. If you choose the
          light or dark look, that choice is kept in your own browser only.
        </p>
        <p>
          When you sign in, we keep a sign-in cookie in your browser so you stay signed in. Your account needs it to
          work, and it is removed when you sign out.
        </p>
      </>
    ),
  },
  {
    id: 'how-long',
    heading: 'How long we keep your details',
    content: (
      <ul className={LEGAL_LIST}>
        <li>a request that does not become a booking: up to 2 years, then we delete it;</li>
        <li>
          a booking, its payments and the signed undertaking form with the ID copy: as long as our accounts and the law
          need them;
        </li>
        <li>your account and its sign-in records: until you ask us to delete it;</li>
        <li>
          records of visits and of refused requests: kept permanently, for long-term visitor numbers and security;
        </li>
        <li>sooner if you ask us, where the law allows.</li>
      </ul>
    ),
  },
  {
    id: 'your-choices',
    heading: 'Your choices',
    content: (
      <p>
        You can ask us to show, correct or delete the details we hold about you, or to stop sending you offers. Message
        us on WhatsApp, call us or email{' '}
        <a className={LEGAL_LINK} href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
        . We reply within a few working days.
      </p>
    ),
  },
  {
    id: 'children',
    heading: 'Children',
    content: (
      <p>
        Bookings for children are made by a parent, a guardian, or their school or college. We do not knowingly take
        requests from children on their own.
      </p>
    ),
  },
  {
    id: 'changes',
    heading: 'Changes to this policy',
    content: (
      <p>
        When we change this policy, we change the &quot;Last updated&quot; date at the top of this page. The newest
        version always applies.
      </p>
    ),
  },
]
