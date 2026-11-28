# Privacy policy drafts

Draft text for `/privacy` (`src/app/(public)/privacy/_components/PrivacySections.tsx`), written November 21st, 2026
after a review of the live page. The owner approves the wording, and a lawyer reads it with the legal review in
`docs/reference/open-items.md`. Changing the page is code, so each part ships with a spec, and the page's "Last updated" date
(`PRIVACY_UPDATED_ON` in `PrivacySections.tsx`, its own since spec M2-10-11 Q2 B) changes with it. The quoted text below is what visitors would read.

## 1. Gaps in the live page today

Shipped November 28th, 2026 with spec `M2-10-11-privacy-notes` (Q1 B: all of this section; Q3 A: account and sign-in
records are kept until the person asks us to delete the account). Kept here as the record of the wording.

The live page says "On this website we only collect what you type into our forms". Accounts (M2-01) made that untrue:

- Registering keeps a name, email address and password (the API stores only a one-way hash), and a phone number if the
  user adds one to the profile.
- Each sign-in is stored with the visitor's IP address and browser (the API's `session` table, filled by Better Auth;
  the IP is empty in production until the API's `M2-12-client-ip-behind-proxies`).
- The sign-in cookie is not mentioned; the "Cookies" section names only the theme choice and Turnstile.
- Account emails (verify email, reset password, staff invite) go out through Gmail, but "Who sees" mentions Gmail only
  "when you message or email us".
- Not a gap: the API's request log keeps no IP addresses (checked November 21st, 2026).

Suggested fix: a small web spec now, not in M7, because accounts are already live. Proposed text:

- "What we collect", add:
  - "your account, if you create one: your name, email address, password and, if you add it, your phone number. We keep
    your password only in a scrambled form that cannot be turned back into the password;"
  - "when you sign in: the time, your internet address (IP address) and your type of browser and device, to keep your
    account safe."
- "Who sees your details", change the Gmail line to: "WhatsApp (Meta) and Gmail (Google), when you message or email us,
  and for the emails we send about your account, such as confirming your email or resetting your password."
- "Cookies and spam protection", add: "When you sign in, we keep a sign-in cookie in your browser so you stay signed in.
  Your account needs it to work, and it is removed when you sign out."
- "How long we keep your details", add: "your account: until you ask us to delete it;". The owner decides how long
  sign-in records are kept.
- With web `M2-11-social-sign-in-privacy-note` (logged from M2-02, owner, November 23rd, 2026), add: "if you sign in with Google or Facebook, we receive your name,
  email address and profile picture from them."

## 2. Visitor log text (ships with M7-08 and M7-09)

Add only in the release that turns the visitor log on; until then the page must keep saying there are no trackers.

- "What we collect", add:
  - "each visit to this website: the date and time, your internet address (IP address), the country, province and city
    it points to (an estimate we look up on our own server, using data from DB-IP), the first page you opened, the
    website or ad that sent you, and your type of browser and device. If you are signed in, we link the visit to your
    account;"
  - "requests we refuse: when our server refuses a request (for example too many requests in a short time, or a failed
    spam check), we record the time, your internet address and its estimated location, and the page. An address that
    keeps being refused may be blocked for a while."
- "How we use your details", add:
  - "to see which pages and ads bring visitors to us;"
  - "to protect this website from anyone who floods it with requests."
- "Who sees your details", add: "visit records and blocked addresses: only our admins. We look up the location on our
  own server, so your internet address is not sent to anyone for this."
- "Cookies and spam protection", replace "This website uses no analytics or advertising trackers. We will update this
  page before we add any." with: "We count visits ourselves. When you open this website, your browser keeps a random
  visit number until you close the browser or have not opened a page for 30 minutes, so one visit is counted once. We
  use no outside analytics or advertising trackers."
- "How long we keep your details", add: "records of visits and of refused requests: kept permanently, for long-term
  visitor numbers and security."

## 3. Consent banner for UK and EU visitors (slice `M7-10-region-consent-banner`)

Ads target Pakistan only for now (owner, November 21st, 2026), but nobody knows when they will reach the UK or the EU.
So the banner is built in M7 with the visitor log, and the visitor log never goes live without it; it then works on its
own whenever such visitors arrive.

- It can show only to visitors from those regions. On each request the website server reads the visitor's country from
  Vercel's `x-vercel-ip-country` header (Vercel's docs list it on all plans; confirm then), and shows the banner only
  for EU and EEA countries, the UK and Switzerland.
- Until the visitor accepts, the browser reports no visit. If they decline, it never reports one, and the choice is kept
  in the browser. Records of refused requests are security records and usually need no consent; the lawyer confirms.
- A visitor on a VPN may show another country, which is the usual trade-off of a region-based banner.
- Privacy text, added in the same release: "If you visit from the European Union, the European Economic Area, the
  United Kingdom or Switzerland, we ask before we count your visit. If you say no, we do not count it. To change your
  choice, use the 'Privacy choices' link at the bottom of any page." The spec names the link and decides its wording.
