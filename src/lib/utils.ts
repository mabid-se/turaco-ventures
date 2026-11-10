import { IMAGE_HOSTS } from '@/lib/constants'

export { cn } from 'cn'

/** True when `pathname` is the link's section or a page inside it (`/trips/naran` is in `/trips`). */
export function isActiveLink(pathname: string, link: string): boolean {
  if (link === '/') return pathname === '/'
  return pathname === link || pathname.startsWith(`${link}/`)
}

/** "3 days, 2 nights" from the API's day count; a one-day trip is "1 day". Display text only (spec M1-01 AC-4). */
export function formatDuration(days: number): string {
  if (days <= 1) return '1 day'
  const nights = days - 1
  return `${days} days, ${nights} ${nights === 1 ? 'night' : 'nights'}`
}

/** True for an https photo on a host in IMAGE_HOSTS; anything else shows the neutral photo block. */
export function isAllowedImageUrl(url: string | null): url is string {
  if (!url || !URL.canParse(url)) return false
  const { protocol, hostname } = new URL(url)
  return protocol === 'https:' && IMAGE_HOSTS.includes(hostname)
}
