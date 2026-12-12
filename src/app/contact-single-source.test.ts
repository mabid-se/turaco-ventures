// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/*
  Spec M7-06 AC-5: the site's contact details live in src/lib/constants.ts only, so changing a number, the email or
  a social link there changes the whole site. Comments are skipped (visitors never see them); tests, test fixtures
  and the generated client are not scanned.
*/

const ROOT = path.join(process.cwd(), 'src')
const SKIPPED = new Set(['generated', 'test'])

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name)
    if (statSync(file).isDirectory()) return SKIPPED.has(name) ? [] : walk(file)
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [file] : []
  })

const relative = (file: string) => path.relative(process.cwd(), file).replace(/\\/g, '/')

const FILES = walk(ROOT).filter((file) => !['src/lib/constants.ts', 'src/types/schemas.ts'].includes(relative(file)))

/** Code without block comments and line comments (a `//` after a colon is a URL, so it stays). */
const withoutComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')

const RULES: { name: string; pattern: RegExp }[] = [
  { name: 'Pakistani mobile number', pattern: /(?:\+92[\s-]?|\b0)3\d{2}[\s-]?\d{7}\b|\b923\d{9}\b/ },
  { name: 'email address', pattern: /[\w.+-]+@(?!example\.com)[\w-]+\.[a-z]{2,}/i },
  { name: 'wa.me link with a number', pattern: /wa\.me\/\d/ },
  { name: 'Facebook or Instagram link', pattern: /(?:facebook|instagram)\.com/i },
  { name: 'social handle', pattern: /turacoventures\.pk/i },
  { name: 'office street', pattern: /Sir Syed|Iqbal Boulevard/i },
]

const findings = (source: string) =>
  RULES.filter((rule) => rule.pattern.test(withoutComments(source))).map((rule) => rule.name)

describe('contact details come from constants.ts only (spec M7-06 AC-5)', () => {
  it('scans the app source', () => {
    expect(FILES.some((file) => relative(file) === 'src/app/(public)/contact/_components/ContactDetails.tsx')).toBe(
      true,
    )
  })

  it('no source file outside constants.ts types a contact detail', () => {
    const report = FILES.flatMap((file) =>
      findings(readFileSync(file, 'utf8')).map((rule) => `${relative(file)}: ${rule}`),
    )
    expect(report).toEqual([])
  })

  it('catches each kind of contact detail, and skips comments and placeholders', () => {
    expect(findings("const a = 'call +92 330 5978097'")).toEqual(['Pakistani mobile number'])
    expect(findings("const a = '03305978097'")).toEqual(['Pakistani mobile number'])
    expect(findings("const a = 'turacoventures@gmail.com'")).toEqual(['email address'])
    expect(findings("const a = 'https://wa.me/923053554532'")).toEqual([
      'Pakistani mobile number',
      'wa.me link with a number',
    ])
    expect(findings("const a = 'https://www.instagram.com/x'")).toEqual(['Facebook or Instagram link'])
    expect(findings("const a = '@turacoventures.pk'")).toEqual(['social handle'])
    expect(findings('// call +92 330 5978097\n/* turacoventures@gmail.com */')).toEqual([])
    expect(findings("const a = 'name@example.com'")).toEqual([])
    expect(findings('const a = `https://wa.me/${phone}`')).toEqual([])
  })
})
