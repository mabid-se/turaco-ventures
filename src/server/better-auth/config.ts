import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'

import { env } from '@/env'
import { db } from '@/server/db'

/**
 * Better Auth stores its own users and sessions in the local SQLite file.
 * Business data stays in the turaco-api database.
 */
export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'sqlite',
  }),
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  emailAndPassword: {
    enabled: true,
  },
})

export type Session = typeof auth.$Infer.Session
