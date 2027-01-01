import { createHash } from 'node:crypto'

import { IMAGE_HOSTS } from './photos'

// What the browser may load and run on our pages (spec M9-08). Server only: proxy.ts and next.config.ts send it.
// No path-alias imports: next.config.ts reads this file. A new outside service: docs/reference/deployment.md.

const TURNSTILE = 'https://challenges.cloudflare.com'
/** The presigned uploads of photos, videos and receipts; the account id in front differs per setup. */
const UPLOADS = 'https://*.r2.cloudflarestorage.com'
/** Photos and videos show from here. */
const MEDIA = IMAGE_HOSTS.filter((host) => host.endsWith('.r2.dev')).map((host) => `https://${host}`)

/**
 * Sets the light or dark class before the page shows (AC-7), as next-themes does with the options in
 * `src/app/layout.tsx`. Ours, because its text never changes: the strict rule allows exactly this text by its hash,
 * and the public pages stay cached.
 */
export const THEME_SCRIPT = `try{let r=document.documentElement,t=localStorage.getItem("theme")||"system";if(t==="system")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";r.classList.remove("light","dark");r.classList.add(t);if(t==="light"||t==="dark")r.style.colorScheme=t}catch{}`
const THEME_SCRIPT_HASH = `'sha256-${createHash('sha256').update(THEME_SCRIPT).digest('base64')}'`

/**
 * Admin, My account, sign-in pages and shared quotations. Also /403, which shows the admin menu: from a normal page its
 * links would carry the normal rule into /admin (AC-4). Every one is built per request, which the strict rule needs.
 */
const STRICT_PAGE =
  /^\/((admin|account)(\/.*)?|q\/[^/]+|login|register|forgot-password|reset-password|verify-email|accept-invite|403)\/?$/

export const isStrictPage = (pathname: string) => STRICT_PAGE.test(pathname)

type PolicyOptions = {
  /** A new code per request makes the rule strict: a script written into the page runs only with it. */
  nonce?: string
  isDevelopment?: boolean
}

/** The Content-Security-Policy header. Without a nonce it is the normal rule, which also fits cached pages. */
export function contentSecurityPolicy({ nonce, isDevelopment = false }: PolicyOptions = {}) {
  const inlineScripts = nonce ? [`'nonce-${nonce}'`, THEME_SCRIPT_HASH] : ["'unsafe-inline'"]
  const rules = {
    'default-src': ["'self'"],
    // React's development build uses eval; the dev server talks over a socket.
    'script-src': ["'self'", TURNSTILE, ...inlineScripts, ...(isDevelopment ? ["'unsafe-eval'"] : [])],
    'connect-src': ["'self'", UPLOADS, ...(isDevelopment ? ['ws:'] : [])],
    // Menus, toasts and the map set their own inline styles.
    'style-src': ["'self'", "'unsafe-inline'"],
    // Any https photo: profile photos come from Google, Facebook and others, map tiles from OpenStreetMap.
    'img-src': ["'self'", 'data:', 'blob:', 'https:'],
    'media-src': ["'self'", 'blob:', ...MEDIA],
    'frame-src': [TURNSTILE],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  }
  return Object.entries(rules)
    .map(([name, sources]) => `${name} ${sources.join(' ')}`)
    .join('; ')
}
