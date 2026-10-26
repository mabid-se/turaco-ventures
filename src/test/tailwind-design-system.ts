import { readFileSync } from 'node:fs'
import path from 'node:path'
import { __unstable__loadDesignSystem } from 'tailwindcss'

/*
  Test helper (spec M0-13 revision 2): Tailwind's own design system built from src/app/globals.css, the same engine
  the editor uses for its suggestCanonicalClasses check. __unstable__loadDesignSystem is marked unstable by Tailwind;
  if an update changes it, adjust this file only.
*/

const ROOT = process.cwd()

/** Resolves an @import id the way Tailwind's CLI does: relative files, or a package's "style" export. */
function resolveStylesheet(id: string, base: string): string {
  if (id.startsWith('.') || path.isAbsolute(id)) return path.resolve(base, id)
  const segments = id.split('/')
  const scoped = id.startsWith('@')
  const name = segments.slice(0, scoped ? 2 : 1).join('/')
  const sub = segments.slice(scoped ? 2 : 1).join('/')
  const dir = path.join(ROOT, 'node_modules', name)
  const pkg = JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')) as {
    exports?: Record<string, string | { style?: string }>
    style?: string
    main?: string
  }
  const entry = pkg.exports?.[sub ? `./${sub}` : '.']
  const fallback = sub || pkg.style || pkg.main || 'index.css'
  const target = typeof entry === 'string' ? entry : (entry?.style ?? fallback)
  return path.join(dir, target)
}

export function loadAppDesignSystem() {
  const css = readFileSync(path.join(ROOT, 'src/app/globals.css'), 'utf8')
  return __unstable__loadDesignSystem(css, {
    base: path.join(ROOT, 'src/app'),
    loadStylesheet: async (id, base) => {
      const file = resolveStylesheet(id, base)
      return { path: file, base: path.dirname(file), content: readFileSync(file, 'utf8') }
    },
  })
}
