import { createAuthClient } from 'better-auth/react'

/**
 * Better Auth client for the browser (spec M2-00 AC-2). No baseURL: it calls `/api/auth/*` on the page's own origin,
 * which Next.js rewrites to the API, so the session cookie lives on the web's domain (also on Vercel previews).
 */
export const authClient = createAuthClient({
  // Look up fetch on every call, like the API client, so test interceptors set up after this module loads are used.
  fetchOptions: { customFetchImpl: (input, init) => globalThis.fetch(input, init) },
})
