import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const root = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: '@', replacement: path.resolve(root, 'src') },
      // server-only throws outside a React Server build; tests load server modules directly (spec M2-00).
      { find: 'server-only', replacement: path.resolve(root, 'node_modules/server-only/empty.js') },
      // Vitest picks Sentry's Node build even under jsdom; the code these tests run is browser code (spec M7-03).
      // Exact match, so next.config.ts still gets `@sentry/nextjs/config` (spec M7-02 AC-10).
      {
        find: /^@sentry\/nextjs$/,
        replacement: path.resolve(root, 'node_modules/@sentry/nextjs/build/cjs/index.client.js'),
      },
    ],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    // jsdom screen tests take 1 to 4 s alone and pass 5 s when the pre-commit hook runs ~200 files at once.
    testTimeout: 15_000,
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts', 'next.config.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/app/_components/ui/**', 'src/lib/api/generated/**', 'src/types/schemas.ts'],
    },
  },
})
