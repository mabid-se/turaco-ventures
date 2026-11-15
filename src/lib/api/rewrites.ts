/** The API routes the browser reaches through the web's own domain (spec M2-00 AC-1, decision 23). */
const REWRITTEN_API_PREFIXES = ['/api/auth', '/api/v1'] as const

/**
 * Next.js rewrites to the API, so the API's session cookie is set on and sent to the web's own domain: a direct call
 * from vercel.app to onrender.com is cross-site, and the SameSite=Lax cookie would not go with it. next.config.ts loads
 * this file, so it imports nothing: the config loader cannot resolve `@/` value imports.
 */
export function apiRewrites(apiUrl: string): { source: string; destination: string }[] {
  const origin = apiUrl.replace(/\/+$/, '')
  return REWRITTEN_API_PREFIXES.map((prefix) => ({
    source: `${prefix}/:path*`,
    destination: `${origin}${prefix}/:path*`,
  }))
}
