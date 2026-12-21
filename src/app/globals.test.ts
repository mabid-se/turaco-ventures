// @vitest-environment node
import { readFileSync } from 'node:fs'
import path from 'node:path'
import postcss, { type Rule } from 'postcss'
import { describe, expect, it } from 'vitest'

const APP_CSS = readFileSync(path.join(process.cwd(), 'src/app/globals.css'), 'utf8')
const MOCKUP_CSS = readFileSync(path.join(process.cwd(), 'docs/design/mockups/mockup.css'), 'utf8')
// The fonts live in src/lib/fonts.ts, shared by the root layout and global-error (spec M7-04 AC-5).
const LAYOUT = readFileSync(path.join(process.cwd(), 'src/lib/fonts.ts'), 'utf8')

const FONT_TOKEN_EXCEPTIONS = new Set(['--font-body', '--font-display'])

type Block = {
  selector: string
  media: string
  declarations: Map<string, string>
  important: Set<string>
  atRules: { name: string; params: string }[]
}

function normalize(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function normalizeSelector(selector: string): string {
  return selector
    .split(',')
    .map((part) => part.trim())
    .sort()
    .join(',')
}

function mediaOf(rule: Rule): string {
  const parts: string[] = []
  let node = rule.parent
  while (node && node.type !== 'root') {
    if (node.type === 'atrule' && node.name === 'media') parts.unshift(`@media ${node.params}`)
    node = node.parent
  }
  return parts.join(' and ')
}

function layerOf(rule: Rule): string | null {
  let node = rule.parent
  while (node && node.type !== 'root') {
    if (node.type === 'atrule' && node.name === 'layer') return node.params.trim()
    node = node.parent
  }
  return null
}

function toBlock(rule: Rule): Block {
  const block: Block = {
    selector: normalizeSelector(rule.selector),
    media: mediaOf(rule),
    declarations: new Map(),
    important: new Set(),
    atRules: [],
  }
  for (const node of rule.nodes ?? []) {
    if (node.type === 'decl') {
      block.declarations.set(node.prop, normalize(node.value))
      if (node.important) block.important.add(node.prop)
    } else if (node.type === 'atrule') {
      block.atRules.push({ name: node.name, params: normalize(node.params) })
    }
  }
  return block
}

function collectRules(css: string, predicate: (rule: Rule) => boolean): Block[] {
  const blocks: Block[] = []
  postcss.parse(css).walkRules((rule) => {
    if (predicate(rule)) blocks.push(toBlock(rule))
  })
  return blocks
}

/** Merges rules that share a media context, which is how the cascade reads them. */
function merged(blocks: Block[]): Map<string, Block> {
  const result = new Map<string, Block>()
  for (const block of blocks) {
    const target = result.get(block.media) ?? {
      selector: block.selector,
      media: block.media,
      declarations: new Map<string, string>(),
      important: new Set<string>(),
      atRules: [],
    }
    block.declarations.forEach((value, property) => target.declarations.set(property, value))
    block.important.forEach((property) => target.important.add(property))
    result.set(block.media, target)
  }
  return result
}

function tokens(css: string, selector: string): Map<string, Block> {
  const wanted = normalizeSelector(selector)
  return merged(collectRules(css, (rule) => normalizeSelector(rule.selector) === wanted))
}

function themeDeclarations(css: string): Map<string, string> {
  const declarations = new Map<string, string>()
  postcss.parse(css).walkAtRules((atRule) => {
    if (atRule.name !== 'theme' || normalize(atRule.params) !== 'inline') return
    atRule.walkDecls((decl) => {
      declarations.set(decl.prop, normalize(decl.value))
    })
  })
  return declarations
}

const COLOR_TOKENS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'destructive-foreground',
  'border',
  'input',
  'ring',
  'chart-1',
  'chart-2',
  'chart-3',
  'chart-4',
  'chart-5',
  'sidebar',
  'sidebar-foreground',
  'sidebar-primary',
  'sidebar-primary-foreground',
  'sidebar-accent',
  'sidebar-accent-foreground',
  'sidebar-border',
  'sidebar-ring',
  'success',
  'success-foreground',
  'warning',
  'warning-foreground',
  'info',
  'info-foreground',
  'inverse',
  'inverse-foreground',
  'inverse-muted',
  'whatsapp',
  'whatsapp-foreground',
  'logo-tile',
]

const THEME_MAPPINGS: Record<string, string> = {
  '--font-sans': 'var(--font-body)',
  '--font-heading': 'var(--font-display)',
  '--text-display': 'var(--font-size-display)',
  '--text-display--line-height': '1.02',
  '--text-h1': 'var(--font-size-h1)',
  '--text-h1--line-height': '1.08',
  '--text-h2': 'var(--font-size-h2)',
  '--text-h2--line-height': '1.1',
  '--text-h3': 'var(--font-size-h3)',
  '--text-h3--line-height': '1.25',
  '--shadow-sm': 'var(--shadow-sm)',
  '--shadow-md': 'var(--shadow-md)',
  '--shadow-lg': 'var(--shadow-lg)',
  '--radius-sm': 'calc(var(--radius) * 0.6)',
  '--radius-md': 'calc(var(--radius) * 0.8)',
  '--radius-lg': 'var(--radius)',
  '--radius-xl': 'calc(var(--radius) * 1.4)',
  '--radius-2xl': 'calc(var(--radius) * 1.8)',
  '--radius-3xl': 'calc(var(--radius) * 2.2)',
}

describe('design tokens', () => {
  it('globals.css :root matches mockup.css light tokens and media overrides', () => {
    const mockup = tokens(MOCKUP_CSS, ':root')
    const app = tokens(APP_CSS, ':root')

    expect([...app.keys()].sort()).toEqual([...mockup.keys()].sort())

    for (const [media, mockupBlock] of mockup) {
      const appBlock = app.get(media)
      const where = media || 'top level'
      expect(appBlock, `missing :root block for ${where}`).toBeDefined()
      if (!appBlock) continue

      expect([...appBlock.declarations.keys()].sort(), `token names in ${where}`).toEqual(
        [...mockupBlock.declarations.keys()].sort(),
      )

      for (const [property, value] of mockupBlock.declarations) {
        if (FONT_TOKEN_EXCEPTIONS.has(property)) continue
        expect(appBlock.declarations.get(property), `${property} in ${where}`).toBe(value)
      }
    }
  })

  it('globals.css .dark matches mockup.css dark tokens', () => {
    const mockup = tokens(MOCKUP_CSS, "[data-theme='dark']").get('')
    const app = tokens(APP_CSS, '.dark').get('')
    expect(mockup).toBeDefined()
    expect(app).toBeDefined()
    if (!mockup || !app) return

    const customProperties = (block: Block) =>
      [...block.declarations.keys()].filter((property) => property.startsWith('--')).sort()

    expect(customProperties(app)).toEqual(customProperties(mockup))
    for (const [property, value] of mockup.declarations) {
      expect(app.declarations.get(property), property).toBe(value)
    }
    expect(app.declarations.get('color-scheme')).toBe('dark')
  })

  it('@theme inline maps every colour, font, text, shadow and radius token', () => {
    const theme = themeDeclarations(APP_CSS)

    for (const name of COLOR_TOKENS) {
      expect(theme.get(`--color-${name}`), `--color-${name}`).toBe(`var(--${name})`)
    }
    for (const [property, value] of Object.entries(THEME_MAPPINGS)) {
      expect(theme.get(property), property).toBe(value)
    }

    const colourUtilities = [...theme.keys()].filter((key) => key.startsWith('--color-')).sort()
    expect(colourUtilities).toEqual(COLOR_TOKENS.map((name) => `--color-${name}`).sort())

    // Exactly the mockup's radius steps: sm to 3xl, nothing extra.
    const radiusUtilities = [...theme.keys()].filter((key) => key.startsWith('--radius-')).sort()
    expect(radiusUtilities).toEqual([
      '--radius-2xl',
      '--radius-3xl',
      '--radius-lg',
      '--radius-md',
      '--radius-sm',
      '--radius-xl',
    ])
  })

  it('raw colour values appear only in token blocks', () => {
    postcss.parse(APP_CSS).walkDecls((decl) => {
      const value = normalize(decl.value)
      expect(value, `${decl.prop} has a hex colour`).not.toMatch(/#[0-9a-f]{3,8}/i)
      expect(value, `${decl.prop} has an rgb() colour`).not.toMatch(/\brgba?\(/i)
      expect(value, `${decl.prop} has an hsl() colour`).not.toMatch(/\bhsla?\(/i)
      if (!/oklch\(/i.test(value)) return
      const parent = decl.parent
      const selector = parent?.type === 'rule' ? normalizeSelector(parent.selector) : ''
      expect([':root', '.dark'], `${decl.prop} sits in ${selector || 'unknown'}`).toContain(selector)
    })
  })

  it('font tokens point at the next/font variables', () => {
    const root = tokens(APP_CSS, ':root').get('')
    expect(root?.declarations.get('--font-body')).toBe(
      "var(--font-barlow), ui-sans-serif, system-ui, 'Segoe UI', Roboto, sans-serif",
    )
    expect(root?.declarations.get('--font-display')).toBe(
      "var(--font-fraunces), ui-serif, Georgia, 'Times New Roman', serif",
    )
  })

  it('lib/fonts.ts loads Barlow and Fraunces through next/font', () => {
    expect(LAYOUT).toContain("from 'next/font/google'")
    expect(LAYOUT).toContain('Barlow(')
    expect(LAYOUT).toContain('Fraunces(')
    expect(LAYOUT).toContain("variable: '--font-barlow'")
    expect(LAYOUT).toContain("variable: '--font-fraunces'")
    expect(LAYOUT).not.toContain('Geist')
  })

  it("base layer carries the mockup's global rules", () => {
    const rules = collectRules(APP_CSS, (rule) => layerOf(rule) === 'base')
    const rule = (selector: string, media = '') =>
      rules.find((block) => block.selector === selector && block.media === media)

    const html = rule('html')
    expect(html?.declarations.get('font-size')).toBe('var(--root-size)')
    expect(html?.declarations.get('font-family')).toBe('var(--font-body)')
    expect(html?.declarations.get('font-variation-settings')).toContain("'SOFT' 50")
    expect(html?.declarations.get('font-variation-settings')).toContain("'WONK' 0")
    expect(html?.declarations.get('scroll-padding-top')).toBe('var(--header-height)')

    const body = rule('body')
    expect(body?.declarations.get('background-color')).toBe('var(--background)')
    expect(body?.declarations.get('color')).toBe('var(--foreground)')
    expect(body?.declarations.get('line-height')).toBe('1.6')
    expect(body?.declarations.get('-webkit-font-smoothing')).toBe('antialiased')

    const headings = rule('h1,h2,h3')
    expect(headings?.declarations.get('font-family')).toBe('var(--font-display)')
    expect(headings?.declarations.get('font-weight')).toBe('650')
    expect(headings?.declarations.get('line-height')).toBe('1.1')
    expect(headings?.declarations.get('letter-spacing')).toBe('-0.01em')
    expect(headings?.declarations.get('text-wrap')).toBe('balance')

    const focus = rule(':focus-visible')
    expect(focus?.declarations.get('outline')).toBe('2px solid var(--ring)')
    expect(focus?.declarations.get('outline-offset')).toBe('2px')

    const selection = rule('::selection')
    expect(selection?.declarations.get('background-color')).toBe('var(--primary)')
    expect(selection?.declarations.get('color')).toBe('var(--primary-foreground)')

    const all = rule('*')
    expect(all?.atRules).toContainEqual({ name: 'apply', params: 'border-border outline-ring/50' })

    const reducedMotion = rule('*,::after,::before', '@media (prefers-reduced-motion: reduce)')
    expect(reducedMotion?.declarations.get('animation-duration')).toBe('0.01ms')
    expect(reducedMotion?.declarations.get('transition-duration')).toBe('0.01ms')
    expect(reducedMotion?.important.has('animation-duration')).toBe(true)
    expect(reducedMotion?.important.has('transition-duration')).toBe(true)
  })
})

// Spec M0-13: tokens and named utilities that replace arbitrary values, mirrored in the mockup bridge.
const MOCKUP_JS = readFileSync(path.join(process.cwd(), 'docs/design/mockups/mockup.js'), 'utf8')

const LAYOUT_TOKENS: Record<string, string> = {
  '--tracking-eyebrow': '0.14em',
  '--tracking-tagline': '0.16em',
  '--spacing-header': 'var(--header-height)',
  '--spacing-header-offset': 'calc(var(--header-height) + 1.5rem)',
  '--spacing-viewport-sm': '62dvh',
  '--spacing-viewport-md': '68dvh',
  '--spacing-viewport-lg': '90dvh',
  '--spacing-viewport-xl': '92dvh',
  '--breakpoint-xs': '23.75rem',
  // Spec M0-04: the page container (mockup ui-container) as px-gutter and max-w-page.
  '--spacing-gutter': 'var(--space-gutter)',
  '--container-page': 'calc(var(--container-max) + 2 * var(--space-gutter))',
  // Spec M1-01: section padding (mockup ui-section) as py-section.
  '--spacing-section': 'var(--space-section)',
}

const LAYOUT_UTILITIES: Record<string, [string, string]> = {
  'grid-cols-footer': ['grid-template-columns', '1.4fr 1fr 1fr 1.2fr'],
  'grid-cols-feature': ['grid-template-columns', 'minmax(0, 1.1fr) minmax(0, 1fr)'],
  'scrollbar-none': ['scrollbar-width', 'none'],
}

// Revision 2: functional utilities that take a number on the spacing scale (grid-cols-start-18, auto-rows-44).
const FUNCTIONAL_UTILITIES: Record<string, [string, string]> = {
  'grid-cols-start-*': ['grid-template-columns', '--spacing(--value(integer)) minmax(0, 1fr)'],
  'grid-cols-end-*': ['grid-template-columns', 'minmax(0, 1fr) --spacing(--value(integer))'],
  'auto-rows-*': ['grid-auto-rows', '--spacing(--value(integer))'],
}

// Revision 2: names tied to one component, replaced by the neutral names above.
const RENAMED = [
  '--spacing-photo',
  '--spacing-photo-lg',
  '--spacing-sheet',
  '--spacing-dialog',
  'auto-rows-tile',
  'grid-cols-main-aside',
  'grid-cols-filter-bar',
  'grid-cols-time-row',
  'grid-cols-marker-row',
  'grid-cols-tabs-panel',
]

const DETAILS_MARKER_VARIANT = 'details-marker (&::-webkit-details-marker)'

function utilities(css: string): Map<string, Map<string, string>> {
  const result = new Map<string, Map<string, string>>()
  postcss.parse(css).walkAtRules('utility', (atRule) => {
    const declarations = new Map<string, string>()
    atRule.walkDecls((decl) => {
      declarations.set(decl.prop, normalize(decl.value))
    })
    result.set(normalize(atRule.params), declarations)
  })
  return result
}

describe('layout tokens and utilities (spec M0-13)', () => {
  it('@theme inline defines the spacing, text, tracking and breakpoint tokens', () => {
    const theme = themeDeclarations(APP_CSS)
    for (const [property, value] of Object.entries(LAYOUT_TOKENS)) {
      expect(theme.get(property), property).toBe(value)
    }
  })

  it('globals.css defines the layout utilities and the details-marker variant', () => {
    const defined = utilities(APP_CSS)
    for (const [name, [property, value]] of Object.entries(LAYOUT_UTILITIES)) {
      expect(defined.get(name)?.get(property), `@utility ${name}`).toBe(value)
    }
    const variants: string[] = []
    postcss.parse(APP_CSS).walkAtRules('custom-variant', (atRule) => {
      variants.push(normalize(atRule.params))
    })
    expect(variants).toContain(DETAILS_MARKER_VARIANT)
  })

  it('mockup.js bridges the same tokens, utilities and variants', () => {
    const bridge = normalize(MOCKUP_JS)
    for (const [property, value] of Object.entries(LAYOUT_TOKENS)) {
      expect(bridge, property).toContain(`${property}: ${value};`)
    }
    for (const [name, [property, value]] of Object.entries(LAYOUT_UTILITIES)) {
      expect(bridge, `@utility ${name}`).toContain(`@utility ${name} { ${property}: ${value}; }`)
    }
    expect(bridge).toContain(`@custom-variant ${DETAILS_MARKER_VARIANT};`)
  })
})

// Revision 1 of spec M0-13: the app never uses 11, 13, 15, 17 or 19 px (at the 16 px base).
const OFF_SCALE_PX = [11, 13, 15, 17, 19]

function fixedSizesPx(value: string): number[] {
  const clamp = /^clamp\(([^,]+),[^,]+,([^)]+)\)$/.exec(value)
  const ends = clamp ? [clamp[1] ?? '', clamp[2] ?? ''] : [value]
  return ends.flatMap((part) => {
    const size = /^\s*([\d.]+)(rem|px)\s*$/.exec(part)
    if (!size) return []
    return [Number(size[1]) * (size[2] === 'rem' ? 16 : 1)]
  })
}

describe('font sizes on the even scale (spec M0-13, revision 1)', () => {
  it('no font size or text token in globals.css or mockup.css is 11, 13, 15, 17 or 19 px', () => {
    const offScale: string[] = []
    for (const [name, css] of [
      ['globals.css', APP_CSS],
      ['mockup.css', MOCKUP_CSS],
    ] as const) {
      postcss.parse(css).walkDecls((decl) => {
        const isSize =
          decl.prop === 'font-size' ||
          decl.prop.startsWith('--font-size-') ||
          (/^--text-[\w-]+$/.test(decl.prop) && !decl.prop.endsWith('--line-height'))
        if (!isSize) return
        for (const px of fixedSizesPx(normalize(decl.value))) {
          if (OFF_SCALE_PX.includes(px)) offScale.push(`${name}: ${decl.prop}: ${decl.value} (${px} px)`)
        }
      })
    }
    expect(offScale).toEqual([])
  })

  it('the removed text-ui and text-2xs tokens are defined nowhere', () => {
    const theme = themeDeclarations(APP_CSS)
    expect(theme.has('--text-ui')).toBe(false)
    expect(theme.has('--text-2xs')).toBe(false)
    expect(MOCKUP_JS).not.toContain('--text-ui')
    expect(MOCKUP_JS).not.toContain('--text-2xs')
  })
})

describe('neutral layout names (spec M0-13, revision 2)', () => {
  it('globals.css defines the functional layout utilities', () => {
    const defined = utilities(APP_CSS)
    for (const [name, [property, value]] of Object.entries(FUNCTIONAL_UTILITIES)) {
      expect(defined.get(name)?.get(property), `@utility ${name}`).toBe(value)
    }
  })

  it('mockup.js bridges the same functional utilities', () => {
    const bridge = normalize(MOCKUP_JS)
    for (const [name, [property, value]] of Object.entries(FUNCTIONAL_UTILITIES)) {
      expect(bridge, `@utility ${name}`).toContain(`@utility ${name} { ${property}: ${value}; }`)
    }
  })

  it('the component-specific names are gone from globals.css and mockup.js', () => {
    for (const name of RENAMED) {
      expect(APP_CSS, name).not.toMatch(new RegExp(`${name}(?![\\w-])`))
      expect(MOCKUP_JS, name).not.toMatch(new RegExp(`${name}(?![\\w-])`))
    }
  })
})

// Spec M1-01: the mockup's ui-topo contour lines for navy bands, served from public/patterns.
describe('bg-topo utility (spec M1-01)', () => {
  it('globals.css draws the contour pattern from /patterns/topo.svg', () => {
    const topo = utilities(APP_CSS).get('bg-topo')
    expect(topo?.get('background-image')).toBe("url('/patterns/topo.svg')")
    expect(topo?.get('background-size')).toBe('cover')
    expect(topo?.get('background-position')).toBe('center')
    expect(topo?.get('background-repeat')).toBe('no-repeat')
  })
})

/** A color token's value in one theme block (`:root` or `.dark`) of globals.css. */
function tokenIn(block: ':root' | '.dark', name: string): string {
  const body = [...APP_CSS.matchAll(new RegExp(`(?:^|\\n)${block.replace('.', '\\.')} \\{([^}]*)\\}`, 'g'))]
    .map((match) => match[1]!)
    .find((text) => text.includes('--background:'))!
  const value = new RegExp(`--${name}: (oklch\\([^)]*\\))`).exec(body)?.[1]
  if (!value) throw new Error(`No --${name} in ${block}`)
  return value
}

/** Relative luminance of an oklch() color (OKLab to linear sRGB, clipped to the screen's range). */
function luminance(oklch: string): number {
  const [l, c, h] = oklch.slice(6, -1).split(/\s+/).map(Number) as [number, number, number]
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  const clip = (value: number) => Math.min(1, Math.max(0, value))
  const red = clip(4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S)
  const green = clip(-1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S)
  const blue = clip(-0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(block: ':root' | '.dark', text: string, surface: string): number {
  const [light, dark] = [luminance(tokenIn(block, text)), luminance(tokenIn(block, surface))].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

/** The pairs in DESIGN.md "Contrast checks", plus the admin rail; text needs 4.5:1, field borders and the ring 3:1. */
const CONTRAST_PAIRS: [text: string, surface: string, needs: number][] = [
  ['foreground', 'background', 4.5],
  ['foreground', 'card', 4.5],
  ['muted-foreground', 'background', 4.5],
  ['muted-foreground', 'muted', 4.5],
  ['muted-foreground', 'card', 4.5],
  ['primary-foreground', 'primary', 4.5],
  ['secondary-foreground', 'secondary', 4.5],
  ['accent-foreground', 'accent', 4.5],
  ['destructive-foreground', 'destructive', 4.5],
  ['destructive', 'card', 4.5],
  ['success-foreground', 'success', 4.5],
  ['success', 'card', 4.5],
  ['warning-foreground', 'warning', 4.5],
  ['info-foreground', 'info', 4.5],
  ['info', 'card', 4.5],
  ['inverse-foreground', 'inverse', 4.5],
  ['inverse-muted', 'inverse', 4.5],
  ['primary', 'inverse', 4.5],
  ['whatsapp-foreground', 'whatsapp', 4.5],
  ['sidebar-foreground', 'sidebar', 4.5],
  ['sidebar-primary-foreground', 'sidebar-primary', 4.5],
  ['sidebar-accent-foreground', 'sidebar-accent', 4.5],
  ['input', 'background', 3],
  ['input', 'card', 3],
  ['ring', 'background', 3],
  ['ring', 'card', 3],
  // The scrollbar handle is part of a control (spec M7-16 AC-6): 3:1 on the page, cards, dialogs and menus.
  ['scrollbar-thumb', 'background', 3],
  ['scrollbar-thumb', 'card', 3],
  ['scrollbar-thumb', 'popover', 3],
  ['scrollbar-thumb-hover', 'background', 3],
  ['scrollbar-thumb-hover', 'card', 3],
]

describe('color contrast of the tokens (spec M7-01 AC-9, WCAG 2.1 AA)', () => {
  it.each(
    CONTRAST_PAIRS.flatMap(([text, surface, needs]) => [
      [':root', text, surface, needs] as const,
      ['.dark', text, surface, needs] as const,
    ]),
  )('%s: %s on %s reaches %s:1', (block, text, surface, needs) => {
    expect(contrast(block, text, surface)).toBeGreaterThanOrEqual(needs)
  })

  it('matches the DESIGN.md table, so the formula reads the tokens right', () => {
    expect(contrast(':root', 'foreground', 'background')).toBeCloseTo(15.2, 0)
    expect(contrast('.dark', 'inverse-muted', 'inverse')).toBeCloseTo(9.1, 0)
  })
})

describe('thin brand scrollbars (spec M7-16)', () => {
  const baseRules = collectRules(APP_CSS, (rule) => layerOf(rule) === 'base')
  const rule = (selector: string) => baseRules.find((block) => block.selector === selector)?.declarations

  it('draws a thin bar with no arrow buttons and a pill handle in Chrome, Edge and Safari (AC-1, AC-5)', () => {
    expect(rule('::-webkit-scrollbar')?.get('width')).toBe('0.625rem')
    expect(rule('::-webkit-scrollbar')?.get('height')).toBe('0.625rem')
    expect(rule('::-webkit-scrollbar-button')?.get('display')).toBe('none')
    const thumb = rule('::-webkit-scrollbar-thumb')
    expect(thumb?.get('border-radius')).toBe('9999px')
    expect(thumb?.get('border')).toBe('2px solid transparent')
    expect(thumb?.get('background-clip')).toBe('padding-box')
    expect(rule('::-webkit-scrollbar-corner,::-webkit-scrollbar-track')?.get('background-color')).toBe('transparent')
  })

  it('colors the handle from the two tokens, Ocean on hover or drag (AC-2, AC-6)', () => {
    expect(rule('::-webkit-scrollbar-thumb')?.get('background-color')).toBe('var(--scrollbar-thumb)')
    expect(rule('::-webkit-scrollbar-thumb:active,::-webkit-scrollbar-thumb:hover')?.get('background-color')).toBe(
      'var(--scrollbar-thumb-hover)',
    )
    for (const block of [':root', '.dark'] as const) {
      expect(tokenIn(block, 'scrollbar-thumb-hover'), block).toBe(tokenIn(block, 'ring'))
    }
  })

  it('keeps the bar inside rounded corners of dialogs, sheets and lists, but not on the page (AC-3)', () => {
    expect(rule(':not(html)::-webkit-scrollbar-track:vertical')?.get('margin-block')).toBe('calc(var(--radius) * 1.8)')
  })

  it('gives Firefox the thin width and the same colors (AC-4)', () => {
    const firefox = collectRules(APP_CSS, (node) => {
      const parent = node.parent
      return (
        parent?.type === 'atrule' && (parent as { params: string }).params.includes('not selector(::-webkit-scrollbar)')
      )
    })
    expect(firefox[0]?.selector).toBe('*')
    expect(firefox[0]?.declarations.get('scrollbar-width')).toBe('thin')
    expect(firefox[0]?.declarations.get('scrollbar-color')).toBe('var(--scrollbar-thumb) transparent')
  })

  it('the mockups draw the same scrollbar (AC-7)', () => {
    const mockup = normalize(MOCKUP_CSS)
    expect(mockup).toContain('::-webkit-scrollbar-thumb { background-color: var(--scrollbar-thumb);')
    expect(mockup).toContain('scrollbar-color: var(--scrollbar-thumb) transparent;')
  })
})

describe('large screen scale (spec M8-08)', () => {
  const QHD = '@media (min-width: 2200px)'
  const WIDE = '@media (min-width: 3000px)'
  const scale = (css: string) => {
    const root = tokens(css, ':root')
    const get = (media: string, token: string) => root.get(media)?.declarations.get(token)
    const setters = (token: string) => [...root.values()].filter((block) => block.declarations.has(token))
    return { get, setters }
  }
  const app = scale(APP_CSS)

  it('keeps a 16 px root and the 72rem container below 2200 px (AC-1)', () => {
    expect(app.get('', '--root-size')).toBe('100%')
    expect(app.get('', '--container-max')).toBe('72rem')
  })

  it('sets a 112.5% (18 px) root from 2200 px (AC-2)', () => {
    expect(app.get(QHD, '--root-size')).toBe('112.5%')
    expect(app.get(QHD, '--container-max')).toBeUndefined()
  })

  it('sets a 125% (20 px) root and the 80rem container from 3000 px (AC-3)', () => {
    expect(app.get(WIDE, '--root-size')).toBe('125%')
    expect(app.get(WIDE, '--container-max')).toBe('80rem')
  })

  it('changes the root size only at 2200 and 3000 px, and the html font size reads it (AC-4)', () => {
    expect(app.setters('--root-size').map((block) => block.media)).toEqual(['', QHD, WIDE])
    const html = collectRules(APP_CSS, (rule) => layerOf(rule) === 'base' && rule.selector === 'html')
    expect(html[0]?.declarations.get('font-size')).toBe('var(--root-size)')
  })

  it('mockup.css has the same large-display values as globals.css (AC-6)', () => {
    const mockup = scale(MOCKUP_CSS)
    for (const media of ['', QHD, WIDE]) {
      for (const token of ['--root-size', '--container-max']) {
        expect(mockup.get(media, token), `${token} in ${media || 'top level'}`).toBe(app.get(media, token))
      }
    }
    const html = collectRules(MOCKUP_CSS, (rule) => rule.selector === 'html')
    expect(html.some((block) => block.declarations.get('font-size') === 'var(--root-size)')).toBe(true)
  })
})
