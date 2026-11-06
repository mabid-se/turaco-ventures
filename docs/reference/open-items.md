<!-- Extracted from the full requirements document (docs/requirements-full.md). Section numbers are kept so cross-references still work. -->

## 11. Open items to verify before building

- **Hosting for the Next.js app:** decided November 1st, 2026 (M0-08): Vercel, free plan now and a paid plan once the business earns (the free Hobby plan is meant for non-commercial use). The API is on Render. Setup: `docs/reference/deployment.md`.
- **Facebook login:** requires a Meta developer app and may need app review and a privacy policy URL.
- **Google login:** requires a Google Cloud OAuth client and consent screen.
- **Apple sign-in:** requires a paid Apple Developer account; postponed to the mobile phase.
- **Image/receipt storage:** choose one (Supabase Storage, Cloudflare R2 or similar) and confirm free limits.
- **WhatsApp automation:** the WhatsApp Cloud API could auto-capture leads later; needs Meta business verification. Not in scope for the milestones above.
- **Rich text editor:** decide between Tiptap and plain markdown in M3.
- **Maestro for web:** decided in M0-06 (November 2nd, 2026): Maestro stays. Java 17+, CLI 2.12.0, web selectors and the start-up guard are in `.maestro/README.md`. Still to try: file upload (M3, M6) and the PWA (M6).
- **Tool versions:** confirm current setup steps for Husky, lint-staged, commitlint, Vitest with Next.js, `@date-fns/tz` and the Tailwind aria variants before copying the snippets in section 13.
