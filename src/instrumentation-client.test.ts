import { expect, it, vi } from 'vitest'
import { z } from 'zod'

vi.mock('@/lib/error-reporting', () => ({ startBrowserReporting: vi.fn() }))

// Spec M9-08 AC-9: zod tries `new Function` once; the script rule refuses it and the browser prints that.
it('tells zod not to build code from text, which the script rule refuses', async () => {
  await import('./instrumentation-client')

  expect(z.config().jitless).toBe(true)
})
