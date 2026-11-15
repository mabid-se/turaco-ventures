/**
 * tRPC context, initialisation and procedures.
 *
 * Business queries still go through the generated OpenAPI client. tRPC is for
 * web-local procedures (for example a health ping or a composition endpoint)
 * and must be named in a spec before a screen uses it.
 */

import { initTRPC } from '@trpc/server'
import superjson from 'superjson'
import { ZodError } from 'zod'

/**
 * Only the request headers: the web keeps no database and no session of its own (spec M2-00, decision 23). A
 * procedure that needs the signed-in user reads it from the API with `loadCurrentUser(ctx.headers)`.
 */
export const createTRPCContext = async (opts: { headers: Headers }) => ({ ...opts })

const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: { ...shape.data, zodError: error.cause instanceof ZodError ? error.cause.flatten() : null },
    }
  },
})

export const createCallerFactory = t.createCallerFactory
export const createTRPCRouter = t.router

const timingMiddleware = t.middleware(async ({ next, path }) => {
  const start = Date.now()
  const result = await next()
  const end = Date.now()

  if (t._config.isDev) {
    console.log(`[TRPC] ${path} took ${end - start}ms to execute`)
  }

  return result
})

export const publicProcedure = t.procedure.use(timingMiddleware)
