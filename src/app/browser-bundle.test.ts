// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/**
 * Spec M7-12 AC-1, AC-4: modules every page loads in the browser stay free of zod (about 100 KB), of the validated
 * `src/env.js` (it runs zod) and of the Sentry SDK (loaded after the page shows). Type-only imports are fine. A form
 * brings zod with it when it opens; `npm run build` with the M7-02 check proves the sizes.
 */
const BROWSER_MODULES = [
  'src/instrumentation-client.ts',
  'src/lib/api/client.ts',
  'src/lib/api/errors.ts',
  'src/lib/auth/index.ts',
  'src/lib/auth/failures.ts',
  // Listing helpers the hotel, transport and trip pages load before any form opens (the form rules live apart).
  'src/lib/booking-request.ts',
  'src/lib/review.ts',
  'src/lib/error-reporting.ts',
]
const HEAVY = ['zod', '@/env', '@sentry/nextjs']

/** The modules a file loads up front: `import x from`, `export … from`, never `import type` or `import()`. */
const valueImports = (source: string) =>
  [...source.matchAll(/^(?:import|export)\s+(?!type\b)[^;]*?\sfrom\s+'([^']+)'/gm)].map((match) => match[1])

describe("the API's own address (spec M9-09 AC-10)", () => {
  it('is read only by server code', () => {
    expect(readFileSync('src/lib/api/server-client.ts', 'utf8')).toContain("import 'server-only'")
    for (const file of ['src/lib/constants.ts', 'src/lib/api/client.ts', 'src/lib/api/index.ts'])
      expect(readFileSync(file, 'utf8')).not.toMatch(/NEXT_PUBLIC_API_URL|server-client/)
  })
})

describe('first-load browser modules (spec M7-12)', () => {
  it('load no zod, no validated env and no Sentry SDK up front', () => {
    const report = BROWSER_MODULES.flatMap((file) =>
      valueImports(readFileSync(file, 'utf8'))
        .filter((name) => HEAVY.includes(name))
        .map((name) => `${file} imports ${name}`),
    )

    expect(report).toEqual([])
  })

  it('tells a value import from a type-only one', () => {
    const source = [
      "import { z } from 'zod'",
      "import type { ErrorEvent } from '@sentry/nextjs'",
      "import type * as SentrySdk from '@sentry/nextjs'",
      "export { env } from '@/env'",
      "const load = () => import('@sentry/nextjs')",
    ].join('\n')

    expect(valueImports(source)).toEqual(['zod', '@/env'])
  })
})
