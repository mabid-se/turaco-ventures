import { describe, expect, it } from 'vitest'
import { ApiError, FALLBACK_MESSAGE, NETWORK_MESSAGE, toApiError, toNetworkError } from './errors'

describe('toApiError', () => {
  it('keeps the API message and maps field errors', () => {
    const error = toApiError(400, {
      statusCode: 400,
      message: 'Validation failed',
      errors: [
        { field: 'phone', message: 'phone must be a valid phone number' },
        { field: 'name', message: 'name should not be empty' },
      ],
    })

    expect(error).toBeInstanceOf(ApiError)
    expect(error.kind).toBe('http')
    expect(error.status).toBe(400)
    expect(error.message).toBe('Validation failed')
    expect(error.fieldErrors).toEqual({
      phone: 'phone must be a valid phone number',
      name: 'name should not be empty',
    })
  })

  it('shows the API message for 5xx responses too', () => {
    const error = toApiError(503, { statusCode: 503, message: 'Service unavailable', errors: [] })

    expect(error.message).toBe('Service unavailable')
    expect(error.fieldErrors).toEqual({})
  })

  it('flags 401 and 403', () => {
    const unauthorized = toApiError(401, { statusCode: 401, message: 'Unauthorized', errors: [] })
    const forbidden = toApiError(403, { statusCode: 403, message: 'Forbidden', errors: [] })

    expect(unauthorized.isUnauthorized).toBe(true)
    expect(unauthorized.isForbidden).toBe(false)
    expect(forbidden.isForbidden).toBe(true)
    expect(forbidden.isUnauthorized).toBe(false)
  })

  it.each([
    ['an empty body', undefined],
    ['an empty string', ''],
    ['an HTML page from a proxy', '<html><body>502 Bad Gateway</body></html>'],
    ['invalid JSON kept as text', '{"statusCode": 50'],
    ['an object without the standard shape', { error: 'Bad Gateway' }],
    ['a status code that is not a number', { statusCode: '502', message: 'Bad Gateway', errors: [] }],
    ['an empty message', { statusCode: 502, message: '', errors: [] }],
    ['field errors that are not a list', { statusCode: 502, message: 'Bad Gateway', errors: 'phone' }],
    ['a field error without a message', { statusCode: 502, message: 'Bad Gateway', errors: [{ field: 'phone' }] }],
  ])('falls back for %s', (_case, body) => {
    const error = toApiError(502, body)

    expect(error.kind).toBe('http')
    expect(error.status).toBe(502)
    expect(error.message).toBe(FALLBACK_MESSAGE)
    expect(error.fieldErrors).toEqual({})
  })
})

describe('toApiError reads the API shape without zod (spec M7-12 AC-2)', () => {
  it('treats missing field errors as none and ignores extra keys', () => {
    const error = toApiError(409, { statusCode: 409, message: 'Already sent', error: 'Conflict' })

    expect(error.message).toBe('Already sent')
    expect(error.fromApi).toBe(true)
    expect(error.fieldErrors).toEqual({})
  })
})

describe('toNetworkError', () => {
  it('returns a network error with status 0 and the network message', () => {
    const error = toNetworkError()

    expect(error).toBeInstanceOf(ApiError)
    expect(error.kind).toBe('network')
    expect(error.status).toBe(0)
    expect(error.message).toBe(NETWORK_MESSAGE)
  })
})
