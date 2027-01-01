import { LEGAL_LIST } from '@/app/(public)/_components/LegalPage'

/** "Who sees your details" of the privacy policy; change PRIVACY_UPDATED_ON with this text. */
const WhoSees = () => (
  <>
    <ul className={LEGAL_LIST}>
      <li>our own team, to answer you and run your trip;</li>
      <li>
        visit records and blocked addresses: only our admins. We look up the location on our own server, so your
        internet address is not sent to anyone for this;
      </li>
      <li>
        the hotel or transport company of a booking you confirm, and only what they need, for example the names of the
        guests for a hotel check-in;
      </li>
      <li>the police or other authorities, when the law requires it;</li>
      <li>
        the services that run this website: Vercel (the website), Render (our server), Neon (our database) and
        Cloudflare Turnstile (the spam check on our forms);
      </li>
      <li>
        WhatsApp (Meta) and Gmail (Google), when you message or email us, and for the emails we send about your account,
        such as confirming your email or resetting your password;
      </li>
      <li>
        Google Contacts, in our company account, where our team may save your name, phone number and email so we know
        who is calling or writing, and to keep track of our leads for the follow-up.
      </li>
    </ul>
    <p>
      When a page on this website fails, we send a technical error report to Sentry, our error-tracking service. It
      holds the page and the error, never your name, phone number or email.
    </p>
  </>
)

export default WhoSees
