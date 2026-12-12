// @vitest-environment node
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { relative, SOURCE_FILES } from '@/test/tailwind-sources'

/**
 * Amber (`text-primary`) is about 1.8:1 on sand and card, far under the 4.5:1 text needs (DESIGN.md "Contrast
 * checks"). So a link, or a hover that makes one, never turns its text amber; links are foreground text with an amber
 * underline (spec M7-01 AC-9, Q4 A). Amber text stays fine on navy, where no link needs it.
 */
const CLASS_STRING = /(?:class(?:Name)?=|cva\(|cn\(|const [A-Z_]+ = )\s*\{?\s*['"`]([^'"`]*)['"`]/g
const AMBER_TEXT = /(?:^|\s)(?:hover:)?text-primary(?=\s|$)/
const LINK_LIKE = /(?:^|\s)(?:hover:)?underline(?=\s|$)|hover:border-primary/

describe('links keep readable text (spec M7-01 AC-9)', () => {
  it('no class string in the app or the mockups makes a link amber text', () => {
    const offenders = SOURCE_FILES.filter(
      (file) => /\.(tsx|html)$/.test(file) && !file.includes(`${path.sep}ui${path.sep}`),
    ).flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(CLASS_STRING)]
        .map((match) => match[1]!)
        .filter((classes) => AMBER_TEXT.test(classes) && LINK_LIKE.test(classes))
        .map((classes) => `${relative(file)}: ${classes}`),
    )

    expect(offenders).toEqual([])
  })
})
