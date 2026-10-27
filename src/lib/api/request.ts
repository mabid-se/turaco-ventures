import { toApiError, toNetworkError } from './errors'

type FetchResult = { data?: unknown; error?: unknown; response: Response }

/**
 * Runs one generated-client call and returns its data. Every failure, from an
 * error status to a fetch that never got a response, becomes an ApiError.
 */
export async function apiRequest<Result extends FetchResult>(
  call: () => Promise<Result>,
): Promise<Exclude<Result['data'], undefined>> {
  let result: Result
  try {
    result = await call()
  } catch {
    throw toNetworkError()
  }

  if (!result.response.ok) {
    throw toApiError(result.response.status, result.error)
  }
  return result.data as Exclude<Result['data'], undefined>
}
