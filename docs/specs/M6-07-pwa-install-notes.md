# M6-07 PWA install: notes

Spec: `docs/specs/M6-07-pwa-install.spec.md`.

## Found while drafting (December 11th, 2026)

- Nothing PWA exists yet: no manifest, no service worker, no app icons. `public/brand` has `logo.png` (1460 × 1257),
  `logo-on-dark.png` and `logo.ico`. The root layout sets only `icons: { icon: LOGO_ICON }`.
- Next.js 16 guide `node_modules/next/dist/docs/01-app/02-guides/progressive-web-apps.md`: a built-in manifest file
  convention (`app/manifest.ts`) and a plain service worker file in `public/`; no package needed. A root
  `app/manifest.ts` is linked on every page, which AC-2 does not want, so the link goes through the admin layout.
- `docs/reference/tech-stack.md` names "next-pwa or Serwist"; the `pwa-setup` skill asks the spec to choose (Q1).
  `sharp` is already in `node_modules` (through Next), enough for a one-off icon script without adding it (Q2).
- Mockup `m6-03`: the banner (smartphone icon, "Install Turaco on your phone", "Open Add expense from your home screen
  in one tap." hidden below `xs`, "Install", an X "Not now") sits above the form and is hidden for admin and sales;
  states Shown and Dismissed; it fades in. The pwa-setup skill suggests start_url `/admin`; the add page needs a run
  id, so the mockup's second line cannot be literally true (Q3).
- Roles: the add form shows for super admin, accounts and operations (web M6-03 Authorization), matching the mockup.
- The service worker is scoped to `/admin/`: it still serves the static files those pages load, and stays out of the
  public site. Chrome installs when the start page is inside that scope.
- Safari on iOS fires no `beforeinstallprompt`; installing is only through Share, then Add to Home Screen (Q5).
- Lighthouse 12 removed the PWA category; installability is checked in DevTools and on a phone.

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Service worker | A hand-written, no package; B Serwist | A | A |
| Q2 | App icons | A made from logo.png, owner approves; B owner supplies | A | A |
| Q3 | Start page and banner line | A `/admin/trip-runs`, new line; B `/admin`, mockup line | A | A |
| Q4 | "Not now" memory | A until browser data is cleared; B 30 days; C this visit | A | A |
| Q5 | iPhone | A no banner; B banner with Share instructions | B | B |
| Q6 | Docs name next-pwa or Serwist; Q1 A uses none | A update tech-stack, requirements-full, SETUP-M0; B use Serwist | A | A |
| Q7 | Skill and mockup differ from Q3 A and Q5 B | A update skill and mockup `m6-03`; B skill only | A | A |

Owner, December 11th, 2026, on Q1 to Q5: "keep the suggestions, but stay alinged with docs". Checking the docs found
Q6 and Q7. Owner on Q6 and Q7: "again keep the suggestions, but stay alinged with docs".

Docs changed for Q6 A and Q7 A (December 11th, 2026): the PWA row of `tech-stack.md` and `requirements-full.md`, the
"left out on purpose" line of `SETUP-M0.md`, the pwa-setup skill (no package, start page, app shell, iPhone, manual
check instead of Lighthouse) and mockup `m6-03` (second line "Open your trip runs from your home screen in one tap.",
a new "iPhone" banner state with "Tap Share, then Add to Home Screen" and no Install button).
