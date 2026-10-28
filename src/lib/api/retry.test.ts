import { describe, expect, it } from 'vitest'
import { toApiError, toNetworkError } from './errors'
import { shouldRetryQuery } from './retry'

const serverError = toApiError(503, { statusCode: 503, message: 'Service unavailable', errors: [] })

describe('shouldRetryQuery', () => {
  it.each([
    ['a network error', toNetworkError()],
    ['a 5xx error', serverError],
  ])('retries %s at most twice', (_case, error) => {
    expect(shouldRetryQuery(0, error)).toBe(true)
    expect(shouldRetryQuery(1, error)).toBe(true)
    expect(shouldRetryQuery(2, error)).toBe(false)
  })

  it.each([400, 401, 403, 404, 409, 429])('never retries a %i response', (status) => {
    const error = toApiError(status, { statusCode: status, message: 'Request failed', errors: [] })

    expect(shouldRetryQuery(0, error)).toBe(false)
  })

  it('retries other errors, such as tRPC errors, at most twice', () => {
    const error = new Error('tRPC failed')

    expect(shouldRetryQuery(1, error)).toBe(true)
    expect(shouldRetryQuery(2, error)).toBe(false)
  })
})
