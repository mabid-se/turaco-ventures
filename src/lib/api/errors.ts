import { z } from 'zod'

/** Shown when the response is not the API's error shape (a proxy or host error page). */
export const FALLBACK_MESSAGE = 'Something went wrong. Please try again.'

/** Shown when the request never got a response (offline, DNS, CORS, API down). */
export const NETWORK_MESSAGE = 'We could not reach the server. Check your connection and try again.'

/**
 * Runtime check of an error body. openapi.json does not name the API's error
 * shape, and the body may not come from the API at all, so it arrives as unknown.
 */
const errorBodySchema = z.object({
  statusCode: z.number(),
  message: z.string().min(1),
  errors: z.array(z.object({ field: z.string(), message: z.string() })).default([]),
})

export type ApiErrorKind = 'http' | 'network'

/** Where a failed call went and how the API named it, for error reports (spec M7-03). */
export type ApiCallInfo = {
  /** The method and path pattern, for example `GET /api/v1/admin/trips/{id}`. */
  route?: string
  /** The API's `x-request-id`, when the browser could read it. */
  requestId?: string
}

type ApiErrorInit = ApiCallInfo & {
  kind: ApiErrorKind
  status: number
  message: string
  fieldErrors?: Record<string, string>
  /** True when the body had the API's error shape. */
  fromApi?: boolean
}

/** The one error type every API call throws. The message is safe to show. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number
  readonly fieldErrors: Record<string, string>
  readonly fromApi: boolean
  readonly route: string | undefined
  readonly requestId: string | undefined

  constructor({ kind, status, message, fieldErrors = {}, fromApi = false, route, requestId }: ApiErrorInit) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
    this.fieldErrors = fieldErrors
    this.fromApi = fromApi
    this.route = route
    this.requestId = requestId
  }

  get isUnauthorized() {
    return this.status === 401
  }

  get isForbidden() {
    return this.status === 403
  }
}

/** Maps an HTTP error response to an ApiError. The raw body is never kept. */
export function toApiError(status: number, body: unknown, call: ApiCallInfo = {}): ApiError {
  const parsed = errorBodySchema.safeParse(body)
  if (!parsed.success) {
    return new ApiError({ kind: 'http', status, message: FALLBACK_MESSAGE, ...call })
  }

  const fieldErrors = Object.fromEntries(parsed.data.errors.map(({ field, message }) => [field, message]))
  return new ApiError({ kind: 'http', status, message: parsed.data.message, fieldErrors, fromApi: true, ...call })
}

export function toNetworkError(): ApiError {
  return new ApiError({ kind: 'network', status: 0, message: NETWORK_MESSAGE })
}
