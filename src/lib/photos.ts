// Photos (spec M3-01): where they may load from, and the rules of the API's upload link (API M3-07) and image lists.
// No path-alias imports: next.config.ts reads IMAGE_HOSTS from this file.

/**
 * Hosts whose photos may go through next/image (spec M1-01 Decision 2): the site's own placeholder photos in
 * public/images/web, and the public addresses of the dev and live photo buckets (spec M3-01 Q2, Q5). Not secret: every
 * photo shows them.
 */
export const IMAGE_HOSTS = [
  'turacoventures.vercel.app',
  'pub-6be738485f634509820c25513f8d5e60.r2.dev',
  'pub-d0647a8ee64a474ca573dd4de38d4eaa.r2.dev',
]

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024
export const PHOTO_LIMIT = 20

export type RejectedFile = { name: string; reason: string }

function reasonAgainst(file: File, room: number, limit: number) {
  if (!(PHOTO_TYPES as readonly string[]).includes(file.type)) return 'Only JPG, PNG or WebP'
  if (file.size > PHOTO_MAX_BYTES) return 'Each photo must be 5 MB or less'
  if (room < 1) return `Only ${limit} photos fit`
  return null
}

/**
 * Splits a pick into files to upload and files that break a rule, each with its reason (spec M3-01 AC-3). `room` is
 * how many photos still fit in the list; `limit` names the list's size in the message (10 inside a text, M7-15).
 */
export function checkPhotoFiles(files: File[], room: number, limit: number = PHOTO_LIMIT) {
  const accepted: File[] = []
  const rejected: RejectedFile[] = []
  for (const file of files) {
    const reason = reasonAgainst(file, room - accepted.length, limit)
    if (reason) rejected.push({ name: file.name, reason })
    else accepted.push(file)
  }
  return { accepted, rejected }
}
