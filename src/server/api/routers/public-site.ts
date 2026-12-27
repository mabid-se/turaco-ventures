import { TRPCError } from '@trpc/server'
import { revalidatePath } from 'next/cache'

import { loadCurrentUser } from '@/lib/api/me'
import { canSee } from '@/lib/auth'
import { createTRPCRouter, publicProcedure } from '@/server/api/trpc'

export const publicSiteRouter = createTRPCRouter({
  /**
   * Marks every public page as old, so its next visit rebuilds it (spec M9-05 AC-9). Only for people who can change
   * what visitors see: the API says who is asking. "public" in `publicProcedure` means tRPC adds no check of its own.
   */
  refresh: publicProcedure.mutation(async ({ ctx }) => {
    const user = await loadCurrentUser(ctx.headers)
    if (!user) throw new TRPCError({ code: 'UNAUTHORIZED' })
    if (!canSee(user.role, 'content-editing') && !canSee(user.role, 'review-moderation')) {
      throw new TRPCError({ code: 'FORBIDDEN' })
    }
    revalidatePath('/', 'layout')
    return { status: 'done' as const }
  }),
})
