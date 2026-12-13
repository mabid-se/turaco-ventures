// @vitest-environment node
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/*
  Spec M7-07: the living docs name only scripts, variables and paths that exist, so a renamed script or a moved file
  breaks a test instead of a newcomer's setup. Specs, notes, milestones, PROGRESS, prompts and SETUP-M0 are history
  and are not scanned.
*/

const ROOT = process.cwd()
const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8')

/** The real name on disk, whatever its case (AGENTS.md is AGENTS.MD on the owner's machine; CI is case-sensitive). */
const onDisk = (file: string) => {
  const dir = path.dirname(file)
  const name = readdirSync(path.join(ROOT, dir)).find(
    (entry) => entry.toLowerCase() === path.basename(file).toLowerCase(),
  )
  return name ? path.posix.join(dir, name).replace(/^\.\//, '') : file
}

/** Whether a repo path exists in any case, so `AGENTS.md` in a README finds AGENTS.MD on Linux CI too. */
const existsAnyCase = (file: string) =>
  existsSync(path.join(ROOT, file)) ||
  (existsSync(path.join(ROOT, path.dirname(file))) && existsSync(path.join(ROOT, onDisk(file))))

const walk = (dir: string): string[] =>
  readdirSync(path.join(ROOT, dir)).flatMap((name) => {
    const file = path.posix.join(dir, name)
    if (statSync(path.join(ROOT, file)).isDirectory()) return walk(file)
    return name.endsWith('.md') ? [file] : []
  })

const SCANNED_DOCS = [
  'README.md',
  onDisk('AGENTS.md'),
  'docs/README.md',
  'docs/STANDARDS.md',
  '.maestro/README.md',
  ...walk('docs/reference'),
  ...walk('.claude/skills'),
]

const SCRIPTS = Object.keys((JSON.parse(read('package.json')) as { scripts: Record<string, string> }).scripts)

/** `npm run <name>` names in a doc. A line about the API repo names the API's own scripts, so it is skipped. */
const npmRunNames = (doc: string) =>
  doc
    .split('\n')
    .filter((line) => !/API repo|turaco-ventures-api|turaco-api/i.test(line))
    .flatMap((line) => [...line.matchAll(/npm run ([\w:-]+)/g)].map((match) => match[1] ?? ''))

/** The first column of the README's "Scripts" table. */
const readmeScripts = (readme: string) => {
  const section = readme.split(/^## /m).find((part) => part.startsWith('Scripts')) ?? ''
  return [...section.matchAll(/^\| `([^`]+)` *\|/gm)].map((match) => match[1] ?? '')
}

/** Variables declared in src/env.js. NODE_ENV is set by Node and Next.js, never by hand. */
const envVariables = (source: string) =>
  [...(source.split('runtimeEnv:')[1] ?? '').matchAll(/^\s+([A-Z_]+): process\.env/gm)]
    .map((match) => match[1] ?? '')
    .filter((name) => name !== 'NODE_ENV')

const FILE_EXTENSIONS = /\.(md|mdx|json|ts|tsx|js|mjs|cjs|css|yaml|yml|example|webmanifest)$/

/** Backticked repo paths: a folder path or a file name with a known extension; no URLs, routes or placeholders. */
const repoPaths = (doc: string) =>
  [...doc.matchAll(/`([^`\s]+)`/g)]
    .map((match) => match[1] ?? '')
    .filter((token) => !/[:<>*{}]/.test(token) && !token.startsWith('/') && !token.startsWith('turaco-ventures-api/'))
    .filter((token) => /^[\w.@()[\]-]+(\/[\w.@()[\]-]+)*\/?$/.test(token))
    .filter((token) => token.includes('/') || FILE_EXTENSIONS.test(token))

describe('the docs name only what exists (spec M7-07)', () => {
  it('scans the living docs', () => {
    expect(SCANNED_DOCS).toEqual(expect.arrayContaining(['README.md', 'docs/reference/deployment.md']))
    expect(SCANNED_DOCS.some((file) => file.startsWith('.claude/skills/'))).toBe(true)
  })

  it('the README lists every script once, and no other (AC-2)', () => {
    const listed = readmeScripts(read('README.md'))
    expect(new Set(listed).size).toBe(listed.length)
    expect([...listed].sort()).toEqual([...SCRIPTS].sort())
  })

  it('every `npm run` in the living docs is a script (AC-5)', () => {
    const report = SCANNED_DOCS.flatMap((file) =>
      npmRunNames(read(file))
        .filter((name) => !SCRIPTS.includes(name))
        .map((name) => `${file}: npm run ${name}`),
    )
    expect(report).toEqual([])
  })

  it('every variable in src/env.js is in .env.example and deployment.md (AC-6)', () => {
    const variables = envVariables(read('src/env.js'))
    expect(variables).toContain('NEXT_PUBLIC_API_URL')
    const report = ['.env.example', 'docs/reference/deployment.md'].flatMap((file) =>
      variables.filter((name) => !read(file).includes(name)).map((name) => `${file}: ${name}`),
    )
    expect(report).toEqual([])
  })

  it('every backticked path in the two READMEs exists (AC-9)', () => {
    const report = ['README.md', 'docs/README.md'].flatMap((file) =>
      repoPaths(read(file))
        .filter((token) => !existsAnyCase(token))
        .map((token) => `${file}: ${token}`),
    )
    expect(report).toEqual([])
  })

  it('reads names, tables and paths as intended', () => {
    expect(
      npmRunNames('Run `npm run dev`, then npm run generate:local.\nIn the API repo: npm run openapi:export'),
    ).toEqual(['dev', 'generate:local'])
    expect(
      readmeScripts('## Scripts\n\n| Script | Does |\n| --- | --- |\n| `dev` | runs |\n\n## Next\n| `x` | y |'),
    ).toEqual(['dev'])
    expect(
      envVariables('runtimeEnv: {\n    NODE_ENV: process.env.NODE_ENV,\n    NEXT_PUBLIC_A: process.env.A,\n'),
    ).toEqual(['NEXT_PUBLIC_A'])
    expect(
      repoPaths('`src/lib/constants.ts` `.env.example` `npm run dev` `/status` `http://x.y/z` `docs/<id>.md` `foo`'),
    ).toEqual(['src/lib/constants.ts', '.env.example'])
  })
})
