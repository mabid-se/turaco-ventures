// @vitest-environment node
import { loadAppDesignSystem } from '@/test/tailwind-design-system'
import { classesIn, relative, SOURCE_FILES } from '@/test/tailwind-sources'
import { beforeAll, describe, expect, it } from 'vitest'

/*
  Spec M0-13 revision 2: every class is already in Tailwind's canonical form (the editor's suggestCanonicalClasses
  check), for example aria-current: instead of aria-[current=true]:, and the neutral layout utilities compile.
*/

type DesignSystem = Awaited<ReturnType<typeof loadAppDesignSystem>>
let ds: DesignSystem

beforeAll(async () => {
  ds = await loadAppDesignSystem()
}, 30_000)

const uses = new Map<string, Set<string>>()
for (const file of SOURCE_FILES) {
  for (const className of classesIn(file)) {
    // ui-* are the mockups' component classes from mockup.css, not Tailwind utilities.
    if (className.startsWith('ui-')) continue
    if (!uses.has(className)) uses.set(className, new Set())
    uses.get(className)?.add(relative(file))
  }
}

describe('canonical Tailwind classes (spec M0-13, revision 2)', () => {
  // One class at a time: given several, canonicalizeCandidates may merge them (mt-2 mb-2 to my-2).
  // Checking about 1,500 classes takes a few seconds, more when the whole suite runs in parallel.
  it('every class in src and the mockups is already canonical', { timeout: 30_000 }, () => {
    const classes = [...uses.keys()]
    const canonical = classes.map(
      (className) => ds.canonicalizeCandidates([className], { rem: 16 })[0],
    )
    const notCanonical = classes.flatMap((className, i) =>
      canonical[i] && canonical[i] !== className
        ? [`${className} -> ${canonical[i]} (${[...(uses.get(className) ?? [])].join(', ')})`]
        : [],
    )
    expect(
      notCanonical.slice(0, 25),
      `${notCanonical.length} classes have a canonical form`,
    ).toEqual([])
  })

  it('the neutral layout utilities compile on the spacing scale', async () => {
    // A fresh design system: canonicalizeCandidates changes its internal state, after which
    // candidatesToCss prints var() references instead of the inlined theme values.
    const fresh = await loadAppDesignSystem()
    const [start, end, rows, viewport] = fresh.candidatesToCss([
      'grid-cols-start-18',
      'grid-cols-end-80',
      'auto-rows-44',
      'max-h-viewport-sm',
    ])
    expect(start).toContain('grid-template-columns: calc(var(--spacing) * 18) minmax(0, 1fr)')
    expect(end).toContain('grid-template-columns: minmax(0, 1fr) calc(var(--spacing) * 80)')
    expect(rows).toContain('grid-auto-rows: calc(var(--spacing) * 44)')
    expect(viewport).toContain('max-height: 62dvh')
  })
})
