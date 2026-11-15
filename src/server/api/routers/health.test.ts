// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { appRouter } from '@/server/api/root'

// The context holds only the request headers (spec M2-00 AC-8).
const caller = appRouter.createCaller({ headers: new Headers() })

describe('health router', () => {
  it('answers a ping through the tRPC caller', async () => {
    await expect(caller.health.ping()).resolves.toEqual({ status: 'ok' })
  })
})
