# turaco-web

Next.js web app for Turaco Ventures. See `docs/` and `AGENTS.md`.

Styling rule for people and AI agents (Claude Code, GitHub Copilot): prefer default Tailwind utilities; when none fits, use a design token or named utility from `src/app/globals.css` instead of an arbitrary value such as `w-[...]` or `min-[...]:`. Details in `AGENTS.md` (Code rules, Styling); `src/app/tailwind-conventions.test.ts` enforces it.
