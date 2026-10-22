// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { appRouter } from '@/server/api/root'

const caller = appRouter.createCaller({
  db: {} as never,
  session: null,
  headers: new Headers(),
})

describe('health router', () => {
  it('answers a ping through the tRPC caller', async () => {
    await expect(caller.health.ping()).resolves.toEqual({ status: 'ok' })
  })
})
