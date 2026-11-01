// @vitest-environment node
import { classesIn, parts, relative, SOURCE_FILES } from '@/test/tailwind-sources'
import { describe, expect, it } from 'vitest'

/*
  Convention (AGENTS.md, spec M0-13): prefer default Tailwind utilities; when none fits, use a design token or a
  named utility from src/app/globals.css (mirrored for the mockups in docs/design/mockups/mockup.js).
  Arbitrary values (w-[...], text-[...], bg-[#...], h-(--x), [prop:value]) and arbitrary breakpoint or selector
  variants (min-[...]:, max-[...]:, [&...]:, [@media...]:) are not allowed. State variants (data-[...]:,
  aria-[...]:, has-[...]: and their group-/peer- forms) are how state is styled, so they are allowed.
*/

/** Exceptions that are still needed, with the reason. Each entry must still be used somewhere. */
const ALLOWED: Record<string, string> = {
  // Spec M0-04: the shadcn Button sizes and shields the icons inside it; Tailwind has no default descendant variant.
  '[&_svg]:pointer-events-none': 'shadcn Button: clicks on an icon reach the button',
  '[&_svg]:size-4.5': 'shadcn Button: icon size from mockup.css .ui-button svg (1.125rem)',
  '[&_svg]:shrink-0': 'shadcn Button: icons keep their size in narrow buttons',
}

// Also compound forms such as not-data-[...]: and has-data-[...]: (spec M0-05, shadcn primitives).
const STATE_VARIANT = /^(?:(?:group|peer)-)?(?:(?:not|has|in)-)?(?:data|aria|has|not|in)-\[/

function violations(className: string): string[] {
  const found: string[] = []
  const { variants, utility } = parts(className)
  for (const variant of variants) {
    if (/[[(]/.test(variant) && !STATE_VARIANT.test(variant)) found.push(`arbitrary variant "${variant}:"`)
  }
  const bare = utility.replace(/^!/, '').replace(/^-/, '')
  if (/^\[[^\]]+\]$/.test(bare) || /-\[[^\]]+\](?:\/[\w.[\]]+)?$/.test(bare) || /-\([^)]+\)$/.test(bare)) {
    found.push(`arbitrary value "${utility}"`)
  }
  if (/\/\[[^\]]+\]$/.test(bare)) found.push(`arbitrary modifier "${utility}"`)
  return found
}

const report = SOURCE_FILES.flatMap((file) =>
  classesIn(file).flatMap((className) =>
    violations(className).map((rule) => ({ file: relative(file), className, rule })),
  ),
)

describe('Tailwind conventions (spec M0-13)', () => {
  it('scans the app and the mockups', () => {
    expect(SOURCE_FILES.some((file) => file.endsWith('globals.css'))).toBe(true)
    expect(SOURCE_FILES.some((file) => file.endsWith('m1-01-landing.html'))).toBe(true)
  })

  it('no arbitrary values or arbitrary variants in src and the mockups', () => {
    const left = report.filter((item) => !(item.className in ALLOWED))
    const summary = left.slice(0, 25).map((item) => `${item.file}: ${item.className} (${item.rule})`)
    expect(summary, `${left.length} arbitrary classes; first ones listed`).toEqual([])
  })

  it('state variants are allowed', () => {
    expect(violations('group-data-[state=open]/header:bg-background')).toEqual([])
    expect(violations('aria-[current=page]:underline')).toEqual([])
    expect(violations('has-[#mobile-menu[data-state=open]]:text-foreground')).toEqual([])
    expect(violations('group-has-[option[value=x]:checked]/form:block')).toEqual([])
    // Spec M0-05: compound state variants from shadcn primitives.
    expect(violations('not-data-[variant=destructive]:focus:text-accent-foreground')).toEqual([])
    expect(violations('has-data-[slot=field]:gap-3')).toEqual([])
    expect(violations('min-[380px]:block')).not.toEqual([])
    expect(violations('w-[3px]')).not.toEqual([])
    expect(violations('h-(--header-height)')).not.toEqual([])
    expect(violations('[scrollbar-width:none]')).not.toEqual([])
  })

  it('every exception in the allowlist is still needed', () => {
    const used = new Set(report.map((item) => item.className))
    for (const className of Object.keys(ALLOWED)) {
      expect(used.has(className), `${className} is no longer used; remove it from ALLOWED`).toBe(true)
    }
  })

  it('uses no removed off-scale text sizes (text-ui is 15 px, text-2xs is 11 px; revision 1)', () => {
    const offScale = SOURCE_FILES.flatMap((file) =>
      classesIn(file)
        .filter((className) => /^text-(?:ui|2xs)$/.test(parts(className).utility))
        .map((className) => `${relative(file)}: ${className}`),
    )
    expect(offScale).toEqual([])
  })
})
