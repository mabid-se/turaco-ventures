import { env } from '@/env'

/** Absolute API URL for MSW handlers, built from the same origin as the client. */
export function apiUrl(path: string) {
  return new URL(path, env.NEXT_PUBLIC_API_URL).toString()
}
