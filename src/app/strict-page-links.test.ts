import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/** Everything a visitor can see on a public page. The strict pages' own files may use `<Link>` between them. */
const STRICT_FOLDERS = ['(auth)', '(public)/account', 'admin', '403', '_components/layout/AdminShell']
const LINK_TO_STRICT_PAGE =
  /<Link\b[^>]*\bhref=\{[^}]*\b(LOGIN|REGISTER|FORGOT_PASSWORD|ACCOUNT|PROFILE|ADMIN|MY_\w+)_PAGE_LINK\b/

const files = readdirSync(__dirname, { recursive: true, encoding: 'utf8' })
  .map((file) => file.split(path.sep).join('/'))
  .filter((file) => file.endsWith('.tsx') && !file.endsWith('.test.tsx'))
  .filter((file) => !STRICT_FOLDERS.some((folder) => file.startsWith(`${folder}/`)))

describe('links from public pages to strict pages (spec M9-08 AC-4)', () => {
  it('are FreshLinks, so the browser loads the page fresh with its strict rule', () => {
    expect(files.length).toBeGreaterThan(50)
    expect(files.filter((file) => LINK_TO_STRICT_PAGE.test(readFileSync(path.join(__dirname, file), 'utf8')))).toEqual(
      [],
    )
  })
})
