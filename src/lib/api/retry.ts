import { ApiError } from './errors'

const MAX_RETRIES = 2

/**
 * TanStack Query retry rule. A 4xx answer will not change on a second try, so
 * only network failures, 5xx and non-API errors (tRPC) are retried.
 */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.kind === 'http' && error.status < 500) {
    return false
  }
  return failureCount < MAX_RETRIES
}
