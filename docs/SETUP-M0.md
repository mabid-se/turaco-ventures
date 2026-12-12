# Milestone 0 setup guide (turaco-web)

> **M0 history.** This is how the project was first created (October 2026). Some scripts and paths here no longer
> exist (the database scripts, `e2e/maestro`). To set up the project today, use the root `README.md` (spec M7-07).

You do the project creation and dependency install by hand. This saves agent credits and takes about 45 to 60 minutes. Every command and config file below was run and checked on a clean machine before it was written here, except the parts marked **not verified** (the shadcn CLI could not be reached from the test machine).

## What this covers (and what it does not)

| Done by you now                                   | Left for the agent (M0 slices)                                         |
| ------------------------------------------------- | ---------------------------------------------------------------------- |
| T3 project: Next.js, tRPC, Better Auth, Drizzle/SQLite, Tailwind | M0-02 format helpers (`formatDate`, `formatPKR`, `slugify`) with tests |
| All planned dependencies installed                | M0-03 API client wrapper, Query provider, MSW handlers                 |
| ESLint rules, Prettier, Vitest, hooks, commitlint | M0-04 layout shells                                                    |
| shadcn/ui initialised                             | M0-05 shared components                                                |
| Folder skeleton, docs, `AGENTS.md`, skills        | M0-06 Maestro spike                                                    |
| First commit                                      | M0-07 design system and M1 mockups, M0-08 CI and deploy                |

So this guide completes the manual half of **M0-01**. The agent then verifies it (Prompt 1 in `docs/prompts/README.md`) and does the rest of M0.

## 0. Before you start

1. Install **Node.js 24 LTS** (Node 22.22 or newer also works). Check: `node -v`.
2. Check npm: `npm -v`. If `npm install` ever fails with `Cannot read properties of null (reading 'edgesOut')`, update npm (`npm install -g npm@latest`) and retry. That is a bug in npm 10.9.x.
3. Have Git installed and a GitHub account. Create an empty private repository named `turaco-web` (no README).
4. Put the two projects side by side, because the web repo copies `openapi.json` from the API repo next door:

```
turaco/
  turaco-api/
  turaco-web/
```

## 1. Create the T3 project

T3 (create-t3-app) provides the Next.js App Router base plus t3-env, tRPC, Better Auth and Drizzle. Select Tailwind, Better Auth, tRPC and Drizzle with SQLite; do **not** select Prisma or another database, because the NestJS API repo owns all business data.

```bash
cd turaco
npx create-t3-app@latest turaco-web --CI --tailwind --betterAuth --trpc --drizzle --dbProvider sqlite --eslint --appRouter --import-alias "@/*" --noGit
cd turaco-web
```

You should now have `package.json`, `next.config.js`, `src/app`, `src/server`, `src/trpc`, `src/env.js`, `drizzle.config.ts` and a `package-lock.json`. Replace the T3 defaults as described in section 4 so the repo keeps its own lint, test and hook standards, and change the `~/*` alias to `@/*` in every generated import.

T3 7.40 installs `next@15`, `react@19` and `zod@3`. This repo runs Next 16, React 19.3 and zod 4, which are compatible with tRPC 11.19 and `@t3-oss/env-nextjs` 0.13; keep the newer versions and let the proof checklist prove it.

If the flags are rejected, run `npx create-next-app@latest --help` and pick the equivalent options: TypeScript yes, Tailwind yes, ESLint yes, App Router yes, `src/` directory yes, alias `@/*`, package manager npm.

## 2. Install dependencies

T3 already installs its base (`@tanstack/react-query`, `@trpc/*`, `better-auth`, `drizzle-orm`, `@libsql/client`, `@t3-oss/env-nextjs`, `superjson`, `server-only`, `zod`, `next`, `react`, `tailwindcss`). Add the packages T3 does not ship, in one command so npm resolves them together:

```bash
npm install @tanstack/react-table react-hook-form @hookform/resolvers date-fns @date-fns/tz openapi-fetch

npm install -D @types/node@22 prettier prettier-plugin-tailwindcss eslint-config-prettier eslint-plugin-testing-library @vitest/eslint-plugin vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom @testing-library/user-event msw husky lint-staged @commitlint/cli @commitlint/config-conventional openapi-typescript @vitest/coverage-v8
```

Left out on purpose (the spec of the milestone that needs them will add them): Tiptap or a markdown editor (M3), an error-tracking SDK (M7). Serwist was planned for M6; web M6-07 Q1 A chose a hand-written service worker instead. Prisma is never added: SQLite through Drizzle exists only for Better Auth sessions.

If npm 12 prints "install scripts blocked", run `npm install-scripts ls` and approve only packages you recognise from this list (for example `npm install-scripts approve <package>`). None of the packages above needs a script to work for this milestone.

## 3. Add shadcn/ui (not verified: needs network access to ui.shadcn.com)

T3 does not ship shadcn, so run this after the scaffold:

```bash
npx shadcn@latest init
```

It asks for a component base and a preset. Choose **Radix** as the base and any preset; the colors, radius and fonts are replaced in M0-07 when the design system is approved. Keep the default `@/components` aliases so the folder layout in section 5 stays valid. The command creates `components.json`, `src/lib/utils.ts` (the `cn` helper) and updates `src/app/globals.css`.

Do **not** add components yet. Agents add them with `npx shadcn@latest add <name>` when a spec needs one.

If the CLI behaves differently from this description, run `npx shadcn@latest init --help` or read the current "Next.js" page of the shadcn docs.

## 4. Add the configuration files

Create or replace each file exactly as shown.

### 4.1 `package.json`: scripts, engines

Add `"type": "module"` (T3 already sets it, and `src/env.js` relies on it), then replace the `"scripts"` block and add `"engines"` next to it:

```json
"type": "module",
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint . --max-warnings=0",
  "lint:fix": "eslint . --fix",
  "format": "prettier --write .",
  "format:check": "prettier --check .",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage",
  "test:e2e": "maestro test e2e/maestro",
  "generate:type": "node scripts/api-sync.mjs && openapi-typescript openapi/openapi.json -o src/lib/api/generated/schema.d.ts && openapi-zod-client openapi/openapi.json -o src/types/schemas.ts --export-schemas --strict-objects --template scripts/openapi-zod-client/schemas.hbs -p scripts/openapi-zod-client/schemas.hbs",
  "generate:local": undefined,
  "db:generate": "drizzle-kit generate",
  "db:migrate": "drizzle-kit migrate",
  "db:push": "drizzle-kit push",
  "db:studio": "drizzle-kit studio",
  "prepare": "husky"
},
"engines": { "node": ">=22" },
```

Also create `.nvmrc` containing one line: `24` (or `22`, whichever you installed).

`test:e2e` starts working in M0-06 when Maestro is installed.

### 4.2 `eslint.config.mjs` (replace the whole file)

```js
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import testingLibrary from "eslint-plugin-testing-library";
import vitest from "@vitest/eslint-plugin";

const GENERATED = ["src/components/ui/**", "src/lib/api/generated/**"];

const viewRestrictedImports = {
  patterns: [
    {
      group: ["@tanstack/react-query"],
      message:
        "Views and shared components must not fetch data. Use a hook in the logic layer.",
    },
    {
      group: ["next/navigation"],
      message: "Router hooks belong in hooks or containers, not views.",
    },
    {
      group: ["@/lib/api", "@/lib/api/*"],
      message: "Views must not import the API client.",
    },
    {
      group: ["@/trpc", "@/trpc/*", "@trpc/*"],
      message: "Views must not call tRPC. Use a hook in the logic layer.",
    },
    {
      group: ["@/server", "@/server/*", "better-auth/react"],
      message: "Views must not import server or auth code.",
    },
    {
      group: ["**/hooks/*", "**/hooks"],
      message: "Views receive data through props, not hooks.",
    },
  ],
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "next-env.d.ts",
    "src/lib/api/generated/**",
  ]),
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: [...GENERATED, "**/*.test.{ts,tsx}"],
    rules: {
      "no-nested-ternary": "error",
      "react/forbid-dom-props": ["error", { forbid: ["style"] }],
      "react/forbid-component-props": ["error", { forbid: ["style"] }],
      "max-lines": [
        "error",
        { max: 200, skipBlankLines: true, skipComments: true },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='className'] ConditionalExpression",
          message:
            "No ternaries in className. Use aria-* or data-* attributes with Tailwind variants.",
        },
        {
          selector: "JSXAttribute[name.name='className'] LogicalExpression",
          message:
            "No conditional class logic in className. Use aria-* or data-* attributes with Tailwind variants.",
        },
        {
          selector: "CallExpression[callee.name='cn'] ConditionalExpression",
          message:
            "No ternaries inside cn(). Use aria-* or data-* attributes with Tailwind variants.",
        },
      ],
    },
  },
  {
    files: [
      "src/features/*/views/**/*.{ts,tsx}",
      "src/components/shared/**/*.{ts,tsx}",
    ],
    ignores: ["**/*.test.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", viewRestrictedImports] },
  },
  {
    files: ["src/features/*/{hooks,logic,schemas}/**/*.ts"],
    rules: {
      "max-lines": [
        "warn",
        { max: 150, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    files: ["**/*.test.{ts,tsx}", "src/test/**/*.{ts,tsx}"],
    plugins: { vitest },
    extends: [testingLibrary.configs["flat/react"]],
    rules: {
      "vitest/no-disabled-tests": "error",
      "vitest/no-focused-tests": "error",
      "vitest/expect-expect": "error",
    },
  },
]);

export default eslintConfig;
```

What it enforces: no `style` prop, no ternary or `&&`/`||` inside `className`, no ternary inside `cn()`, no nested ternaries, 200 lines per file, views and shared components cannot import data-fetching code, no `it.skip` or `.only`, tests must assert something.

### 4.3 `.prettierrc.json`

```json
{
  "semi": false,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 120,
  "plugins": ["prettier-plugin-tailwindcss"],
  "tailwindStylesheet": "./src/app/globals.css",
  "tailwindFunctions": ["cn", "cva"]
}
```

### 4.4 `.prettierignore`

```
node_modules
.next
coverage
package-lock.json
openapi/openapi.json
src/lib/api/generated
src/components/ui
```

### 4.5 `vitest.config.mts`

```ts
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/components/ui/**", "src/lib/api/generated/**"],
    },
  },
});
```

### 4.6 `src/test/setup.ts`

```ts
import "@testing-library/jest-dom/vitest";
```

### 4.7 `scripts/api-sync.mjs`

```js
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("openapi", { recursive: true });
copyFileSync("../turaco-api/openapi.json", "openapi/openapi.json");
console.log("Copied openapi.json from ../turaco-api");
```

### 4.8 `commitlint.config.mjs`

```js
export default { extends: ["@commitlint/config-conventional"] };
```

### 4.9 `.lintstagedrc.json`

```json
{
  "*.{ts,tsx}": [
    "prettier --write",
    "eslint --fix --max-warnings=0 --no-warn-ignored",
    "vitest related --run --passWithNoTests"
  ],
  "*.{js,mjs,cjs,mts,json,css,md,yml,yaml}": ["prettier --write"]
}
```

### 4.10 Git hooks

Run `npx husky init`. It creates the `.husky` folder and a sample `pre-commit`. Then make the three hook files contain exactly this:

`.husky/pre-commit`

```
npx lint-staged
npm run typecheck
```

`.husky/commit-msg`

```
npx --no -- commitlint --edit "$1"
```

`.husky/pre-push`

```
npm test
```

### 4.11 `.env.example` and `.gitignore`

`.env.example` (the committed file also carries a comment per variable; `NEXT_PUBLIC_TURNSTILE_SITE_KEY` was added in M0-15 and is Cloudflare's always-pass test key):

```
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
DATABASE_URL="file:./db.sqlite"
```

The generated `.gitignore` already ignores `.env*`. Add this line below it so the example file is committed:

```
!.env.example
```

The generated API types (`src/lib/api/generated`) are committed on purpose, so the app builds without the API repo next to it. The default `.gitignore` already ignores `/coverage`. Add the local auth database so it is never committed:

```
/db.sqlite
/db.sqlite-journal
/db.sqlite-wal
/db.sqlite-shm
```

## 5. Create the folder skeleton

```bash
mkdir -p src/features src/components/shared src/lib/api/generated src/lib/format src/lib/auth src/test src/server src/trpc e2e/maestro openapi docs/specs docs/design/mockups docs/milestones docs/reference docs/prompts
```

T3 creates `src/server` (Better Auth, Drizzle, tRPC) and `src/trpc` for you. Git ignores empty folders, so the agent creates the files that make the rest real. That is fine.

## 6. Add the project docs, `AGENTS.md` and skills

Unzip `turaco-web-docs.zip` into the **repository root** so that `docs/`, `AGENTS.md` and `.agents/` land next to `package.json`, then move `.agents/skills/*` to `.claude/skills/` (Claude Code only auto-loads skills from there; see M0-10). Do not put `.claude/skills/` in `.gitignore`.

Then check these exist: `AGENTS.md`, `.claude/skills/write-spec/SKILL.md`, `docs/STANDARDS.md`, `docs/specs/_TEMPLATE.spec.md`, `docs/milestones/M0-foundations.md`, `docs/prompts/README.md`.

Replace the generated `README.md` with two lines (name, and "see docs/ and AGENTS.md") to avoid stale instructions.

## 7. Proof checklist (the agent re-runs this in Prompt 1)

Run each check yourself once so you trust the setup.

1. `npm run format` then `npm run lint`, `npm run typecheck`, `npm test` all pass. (`npm test` needs at least one test: create `src/lib/format/sanity.test.ts` with `import { expect, it } from 'vitest'` and `it('adds', () => { expect(1 + 1).toBe(2) })`, and keep it until M0-02 replaces it.)
2. **Bad view is blocked.** Create `src/features/demo/views/Bad.tsx`:

```tsx
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

export function Bad({ active, n }: { active: boolean; n: number }) {
  useQuery({ queryKey: ["x"], queryFn: async () => 1 });
  return (
    <div
      style={{ color: "red" }}
      className={active ? "bg-primary" : "bg-muted"}
    >
      <span className={cn("a", active ? "b" : "c")}>
        {n > 1 ? (n > 2 ? "a" : "b") : "c"}
      </span>
    </div>
  );
}
```

Run `git add -A` then `git commit -m "feat(demo): add bad view"`. The commit must fail with six lint errors (restricted import, `style` prop, className ternary, ternary in `cn()`, nested ternary). Delete the file and run `git reset`. 3. **Bad message is blocked.** With clean code staged, `git commit -m "added stuff"` must fail with `type may not be empty`. 4. **Good commit passes.** `git commit -m "chore: initial project setup"` succeeds. 5. A file longer than 200 lines is rejected by `npm run lint` (`max-lines`). The agent proves this one in Prompt 1.

## 8. Connect to GitHub

```bash
git branch -M main
git remote add origin git@github.com:<your-user>/turaco-web.git
git push -u origin main
```

The pre-push hook runs the tests first. Commit work on branches (`feat/m0-02-format-helpers`) and merge through pull requests once CI exists (M0-08).

## 9. What to do next

Open `docs/prompts/README.md` and follow the M0 order table. In short: finish the API repo's M0 setup, then start the agent here with **Prompt 0** (orientation), then **Prompt 1** (verify the setup), then the M0 slices.

## Troubleshooting (all seen while testing this guide)

| Symptom                                               | Cause and fix                                                                                                                      |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `ERESOLVE` mentioning `vitest` and `@types/node`      | Install `@types/node@22` in the same command as Vitest (step 2)                                                                    |
| `Cannot read properties of null (reading 'edgesOut')` | npm 10.9.x bug. Run `npm install -g npm@latest`, then retry                                                                        |
| "install scripts blocked" (npm 12)                    | Review with `npm install-scripts ls`, approve what you trust                                                                       |
| `next dev` adds a block to `AGENTS.md`                | Next.js re-adds its "This is NOT the Next.js you know" notice. It is already in the provided `AGENTS.md`; commit it with your work |
| Hook says `husky - pre-commit script failed`          | Read the lines above it. Fix the cause. Never use `--no-verify`                                                                    |
| `npm run generate:type` cannot find the file          | The API repo must be a sibling folder named `turaco-ventures-api` (or set `API_REPO_DIR`) with an exported `openapi.json`          |
