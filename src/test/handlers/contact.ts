import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { apiUrl } from './api-url'

type ContactRequest = components['schemas']['CreateContactRequestDto']

export const contactUrl = apiUrl('/api/v1/public/contact')

/** The API's 201 for a contact message (spec M1-02): a general website lead. */
export const contactCreated = {
  data: { leadId: '0d9f6a52-1b2c-4d3e-8f90-a1b2c3d4e5f6', requestType: 'general' },
} satisfies components['schemas']['LeadCreatedResponseDto']

/** Answers 201 and hands every request body to `onBody`, so a test can check what was sent. */
export const contactCreatedHandler = (onBody?: (body: ContactRequest) => void) =>
  http.post(contactUrl, async ({ request }) => {
    onBody?.((await request.json()) as ContactRequest)
    return HttpResponse.json(contactCreated, { status: 201 })
  })

/** 400 with field errors in the standard error shape (API M1-04). */
export const contactFieldErrorsHandler = (errors: { field: string; message: string }[]) =>
  http.post(contactUrl, () => HttpResponse.json({ statusCode: 400, message: 'Bad Request', errors }, { status: 400 }))

/** 429: more than five forms an hour from one connection. */
export const contactRateLimitedHandler = http.post(contactUrl, () =>
  HttpResponse.json({ statusCode: 429, message: 'ThrottlerException: Too Many Requests', errors: [] }, { status: 429 }),
)

/** The fetch rejects, as it does offline or when the API is down. */
export const contactNetworkErrorHandler = http.post(contactUrl, () => HttpResponse.error())
