import { healthRouter } from '@/server/api/routers/health'
import { createCallerFactory, createTRPCRouter } from '@/server/api/trpc'

/**
 * Root tRPC router. Routers added in `src/server/api/routers` are registered
 * here.
 */
export const appRouter = createTRPCRouter({
  health: healthRouter,
})

export type AppRouter = typeof appRouter

/**
 * Server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext)
 * const res = await trpc.health.ping()
 */
export const createCaller = createCallerFactory(appRouter)
