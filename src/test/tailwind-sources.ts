import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

/*
  Test helper (spec M0-13): the files whose Tailwind classes the convention tests check, and how to read the
  classes out of them. Used by src/app/tailwind-conventions.test.ts and src/app/tailwind-canonical.test.ts.
*/

export const ROOT = process.cwd()

function walk(dir: string, accept: (file: string) => boolean): string[] {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name)
    if (statSync(file).isDirectory()) return name === 'generated' ? [] : walk(file, accept)
    return accept(file) ? [file] : []
  })
}

/** App source (no tests, no generated client) and the HTML mockups. */
export const SOURCE_FILES = [
  ...walk(
    path.join(ROOT, 'src'),
    (file) => /\.(tsx?|css)$/.test(file) && !/\.test\.tsx?$/.test(file),
  ),
  ...walk(path.join(ROOT, 'docs/design/mockups'), (file) => file.endsWith('.html')),
]

export function relative(file: string): string {
  return path.relative(ROOT, file).replace(/\\/g, '/')
}

/** Class names from class/className attributes, cn()/cva()/clsx() string arguments and @apply rules. */
export function classesOf(source: string, file: string): string[] {
  const lists: string[] = []
  if (file.endsWith('.css')) {
    for (const match of source.matchAll(/@apply\s+([^;]+);/g)) lists.push(match[1] ?? '')
  } else {
    for (const match of source.matchAll(
      /\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g,
    )) {
      lists.push(match[1] ?? match[2] ?? match[3] ?? '')
    }
    for (const call of source.matchAll(/\b(?:cn|cva|clsx)\(([\s\S]*?)\)/g)) {
      for (const literal of (call[1] ?? '').matchAll(/['"`]([^'"`]+)['"`]/g))
        lists.push(literal[1] ?? '')
    }
  }
  return lists.flatMap((list) => list.replace(/&amp;/g, '&').split(/\s+/)).filter(Boolean)
}

/** Every class used in a file, read from disk. */
export function classesIn(file: string): string[] {
  return classesOf(readFileSync(file, 'utf8'), file)
}

/** Splits "sm:data-[state=open]:w-4" into variants and the utility, ignoring colons inside brackets. */
export function parts(className: string): { variants: string[]; utility: string } {
  const pieces: string[] = []
  let depth = 0
  let current = ''
  for (const char of className) {
    if (char === '[' || char === '(') depth++
    if (char === ']' || char === ')') depth--
    if (char === ':' && depth === 0) {
      pieces.push(current)
      current = ''
    } else current += char
  }
  return { variants: pieces, utility: current }
}
