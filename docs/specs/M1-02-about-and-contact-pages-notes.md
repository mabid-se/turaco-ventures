# M1-02 About and contact pages - question and answer notes

Date: November 12th, 2026
Related spec: `docs/specs/M1-02-about-and-contact-pages.spec.md`

## Q&A decisions

1. **Toast library**
   - Question: M0-05 left the toast "to the first form slice", and this is it. AGENTS.md asks for a toast on form failure, and the mockup's failed state is a toast. Add `sonner` (the shadcn toast, a new dependency), or show the same text as an inline alert above the button?
   - Owner response: "keep your suggestion"
   - Simple answer: the visitor presses Send while offline, and a small card slides in at the bottom: "We could not send your message", with a WhatsApp button. Sonner is MIT licensed, the shadcn default, and uses `next-themes`, which the app already has, so dark mode works without extra code.
   - Final decision (recommended): add `sonner` through `npx shadcn add sonner`; the `Toaster` sits in the public layout. Spec Decision 1, AC-8.

2. **Turnstile widget**
   - Question: load Cloudflare's script with a small hook of our own, or add the package `@marsidev/react-turnstile`?
   - Owner response: "why it's needed?", then "keep your suggestions for these, but please stay aligned with both the docs (web and api)"
   - Simple answer (why Turnstile at all): the API refuses a message without a `turnstileToken`, and only Cloudflare's widget in the visitor's browser can make one. Without it, a bot could send thousands of fake messages overnight and bury the real leads; the honeypot only stops simple bots and the five-per-hour limit only slows one machine. So the widget is required; the question was only how to put it on the page. Our own hook is about 40 lines and adds no dependency; the package does the same in a ready component.
   - Final decision (recommended): no package. A hook and a widget load `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit` through `next/script` and render the widget, following the API guide `turaco-api/docs/reference/public-form-setup.md` 5.5: callbacks for the token, expiry and errors; reset after every response (a token works once and lasts about 300 seconds); "Send message" stays disabled (`aria-disabled`) until the token exists. Tests stub `window.turnstile`, a browser API, like the existing `matchMedia` stub. Spec Decision 2, AC-4 and AC-9.

3. **Missing site key**
   - Question: M0-15 left open what the form does when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is not set (a fresh clone, CI and Maestro, a Vercel preview, or a forgotten production setting).
   - Owner response: "explain", then "keep your suggestions for these, but please stay aligned with both the docs (web and api)"
   - Simple answer: without the key the widget cannot load, so the form never gets a token. Example 1: a new developer clones the repo, runs `npm run dev` before copying `.env.example`, and can still send a test message to the local API. Example 2: if the key were forgotten on Vercel, a visitor sees a clear WhatsApp way out instead of a form that fails every time.
   - Final decision (recommended): outside a production build the widget is replaced by "Security check skipped (no site key)" and the form sends Cloudflare's dummy token `XXXX.DUMMY.TOKEN.XXXX`, which the local API accepts with an empty secret and with the test secret (API guide 4.3 and 5.2). A production build without the key shows "The form is not available right now" with the WhatsApp link and sends nothing; this keeps M0-15's rule that preview deployments have no key and do not submit.
   - Alignment found while checking the docs: M0-15 planned the CI `e2e` job's test site key for "the first form flow", which is now M1-02, so the job gets `NEXT_PUBLIC_TURNSTILE_SITE_KEY: 1x00000000000000000000AA` in this slice (noted in M0-15). The production build check against a missing or test key stays in M1-06; the go-live smoke submission and alerting stay in M7. Spec Decision 3, AC-9, AC-10.
   - Left as it is: the API guide names the web's local file `.env.local`, while this repo uses `.env`; it does not affect this slice.

4. **About page copy and figures**
   - Question: the mockup marks the story as "Draft text" and the figures (Founded 2019, 250+ trips, 6,000+ travellers, 20+ destinations) as "Placeholder numbers". Ship them as they are, wait for the final text, or ship the story and leave out the figures?
   - Owner response: "explain", then "keep your suggestions for these, but please stay aligned with both the docs (web and api)"
   - Simple answer: the badges were for the owner's review; on the live site they look unfinished. Made-up numbers are the bigger risk: a school principal who reads "6,000+ travellers" may book partly on that. The landing page's sample reviews are different, because they claim no facts about the company and stay marked "Sample reviews".
   - Final decision (recommended): the story ships as drafted, without the "Draft text" badge; "Turaco Ventures in numbers" is left out until the owner sends real figures, and a small follow-up adds it back from the `m1-11` mockup. The story and "Why travel with us" texts stay placeholder copy the owner may edit at any time (M0-11). Owner inputs still open, listed in `docs/PROGRESS.md`: real figures, final story text and the about photos. Spec Decision 4, AC-1.

## Approval

- The owner approved the spec on November 12th, 2026 ("approved").
