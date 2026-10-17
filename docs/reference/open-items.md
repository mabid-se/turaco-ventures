<!-- Extracted from the full requirements document (docs/requirements-full.md). Section numbers are kept so cross-references still work. -->

## 11. Open items to verify before building

- **Hosting for the Next.js app:** confirm whether the chosen host's free plan allows commercial use (as far as I know, Vercel's free Hobby plan is non-commercial). Alternatives with free commercial tiers include Cloudflare and Netlify; verify current terms.
- **Facebook login:** requires a Meta developer app and may need app review and a privacy policy URL.
- **Google login:** requires a Google Cloud OAuth client and consent screen.
- **Apple sign-in:** requires a paid Apple Developer account; postponed to the mobile phase.
- **Image/receipt storage:** choose one (Supabase Storage, Cloudflare R2 or similar) and confirm free limits.
- **WhatsApp automation:** the WhatsApp Cloud API could auto-capture leads later; needs Meta business verification. Not in scope for the milestones above.
- **Rich text editor:** decide between Tiptap and plain markdown in M3.
- **Maestro for web:** confirm in the M0 spike that web flows run reliably in CI (runtime requirements, selectors, file upload, PWA). Maestro's own documentation says it supports Android, iOS and web, but web support is newer than mobile support.
- **Tool versions:** confirm current setup steps for Husky, lint-staged, commitlint, Vitest with Next.js, `@date-fns/tz` and the Tailwind aria variants before copying the snippets in section 13.
