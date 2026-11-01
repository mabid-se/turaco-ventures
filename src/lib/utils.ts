export { cn } from 'cn'

/** True when `pathname` is the link's section or a page inside it (`/trips/naran` is in `/trips`). */
export function isActiveLink(pathname: string, link: string): boolean {
  if (link === '/') return pathname === '/'
  return pathname === link || pathname.startsWith(`${link}/`)
}
