import { Toaster } from '@/app/_components/ui/sonner'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import { adminReview, type AdminReview, featuredReview, moderateReviewHandler } from '@/test/handlers/reviews'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import ReviewSheet from './ReviewSheet'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))
afterEach(() => toast.dismiss())

const openSheet = (review: AdminReview | null = adminReview(), role: Role = 'admin') =>
  renderWithQuery(
    <>
      <ReviewSheet review={review} role={role} onClose={vi.fn()} />
      <Toaster />
    </>,
  )
const sheet = () => within(screen.getByRole('dialog', { name: /^Review/ }))
const bodies = (requests: Request[]) => Promise.all(requests.map((request) => request.json()))

describe('ReviewSheet, the review (spec M5-08 AC-4)', () => {
  it('shows status, received, the text, trip, month, customer, public name and "Not checked yet."', () => {
    openSheet()

    expect(sheet().getByText('Received December 8th, 2026, 7:20 PM')).toBeInTheDocument()
    expect(sheet().getByText('Pending')).toBeInTheDocument()
    expect(sheet().getByRole('img', { name: '5 out of 5 stars' })).toBeInTheDocument()
    expect(sheet().getByText(adminReview().text)).toBeInTheDocument()
    expect(sheet().getByText('Hunza & Attabad Lake in winter')).toBeInTheDocument()
    expect(sheet().getByText('October 2026')).toBeInTheDocument()
    expect(sheet().getByText('Amna Siddiqui')).toBeInTheDocument()
    expect(sheet().getByText('amna@example.com')).toBeInTheDocument()
    expect(sheet().getByText('Shown publicly as Amna S., with their city')).toBeInTheDocument()
    expect(sheet().getByText('Not checked yet.')).toBeInTheDocument()
    expect(sheet().getByRole('button', { name: 'Publish' })).toBeInTheDocument()
    expect(sheet().getByRole('button', { name: 'Reject' })).toBeInTheDocument()
  })

  it('shows "Not given", the moderator and the customer-facing reason of a rejected review (UI states)', () => {
    openSheet(
      adminReview({
        status: 'rejected',
        travelMonth: null,
        rejectionReason: "Please leave out the driver's phone number.",
        moderatedBy: { id: 's-sana', name: 'Sana Malik', image: null },
      }),
    )

    expect(sheet().getByText('Not given')).toBeInTheDocument()
    expect(sheet().getByText('Rejected by Sana Malik.')).toBeInTheDocument()
    expect(sheet().getByText('Not published')).toBeInTheDocument()
    expect(sheet().getByText(`The customer sees: "Please leave out the driver's phone number."`)).toBeInTheDocument()
    expect(sheet().getByRole('button', { name: 'Publish' })).toBeInTheDocument()
    expect(sheet().queryByRole('button', { name: 'Reject' })).not.toBeInTheDocument()
  })

  it('says "Review not found" without a review', () => {
    openSheet(null)

    expect(within(screen.getByRole('dialog')).getByText('Review not found')).toBeInTheDocument()
  })
})

describe('ReviewSheet, moderation (spec M5-08 AC-5 to AC-7)', () => {
  it('publishes once while "Saving…" with the toast (AC-5)', async () => {
    const { held, release } = holdAnswer()
    const moderate = moderateReviewHandler(async () => {
      await held
      return HttpResponse.json(adminReview({ status: 'published' }))
    })
    server.use(moderate.handler)
    openSheet()

    await userEvent.click(sheet().getByRole('button', { name: 'Publish' }))
    expect(await sheet().findByRole('button', { name: 'Saving…' })).toBeDisabled()
    release()

    expect(await screen.findByText('Review published')).toBeInTheDocument()
    expect(screen.getByText('It shows on the trip page now.')).toBeInTheDocument()
    expect(await bodies(moderate.requests)).toEqual([{ status: 'published' }])
  })

  it('asks for a reason of 5 to 300 characters, keeps it or rejects with it (AC-6)', async () => {
    const moderate = moderateReviewHandler()
    server.use(moderate.handler)
    openSheet()

    await userEvent.click(sheet().getByRole('button', { name: 'Reject' }))
    await userEvent.click(sheet().getByRole('button', { name: 'Keep it' }))
    expect(sheet().queryByLabelText(/Why are we not publishing it/)).not.toBeInTheDocument()

    await userEvent.click(sheet().getByRole('button', { name: 'Reject' }))
    const reason = sheet().getByLabelText('Why are we not publishing it? The customer sees this.')
    expect(
      sheet().getByText(
        '5 to 300 characters. They can edit the review and send it again. A featured review also leaves the home page.',
      ),
    ).toBeInTheDocument()
    await userEvent.type(reason, 'No')
    await userEvent.click(sheet().getByRole('button', { name: 'Reject review' }))
    expect(await sheet().findByText('Write a reason of 5 to 300 characters.')).toBeInTheDocument()
    expect(moderate.requests).toHaveLength(0)

    await userEvent.type(reason, ' phone numbers, please')
    await userEvent.click(sheet().getByRole('button', { name: 'Reject review' }))
    expect(await screen.findByText('Review rejected')).toBeInTheDocument()
    expect(await bodies(moderate.requests)).toEqual([
      { status: 'rejected', rejectionReason: 'No phone numbers, please' },
    ])
  })

  it('features a published review at once and says so (AC-7)', async () => {
    const moderate = moderateReviewHandler(() => HttpResponse.json({ ...featuredReview, isFeatured: false }))
    server.use(moderate.handler)
    openSheet(featuredReview)

    const feature = sheet().getByRole('switch', { name: 'Feature on the home page' })
    expect(feature).toBeChecked()
    await userEvent.click(feature)

    expect(await screen.findByText('Taken off the home page')).toBeInTheDocument()
    expect(await bodies(moderate.requests)).toEqual([{ isFeatured: false }])
    expect(sheet().getByRole('switch', { name: 'Feature on the home page' })).not.toBeChecked()
  })

  it.each([
    ['feature', 'Only published reviews can be featured'],
    ['status', 'This review was just changed. Close and open it again to see the latest.'],
  ] as const)('explains a 409 on %s (AC-7, error behavior)', async (change, line) => {
    server.use(moderateReviewHandler(() => apiError(409, 'Changed')).handler)
    openSheet(featuredReview)

    if (change === 'feature') await userEvent.click(sheet().getByRole('switch', { name: 'Feature on the home page' }))
    else {
      await userEvent.click(sheet().getByRole('button', { name: 'Reject' }))
      await userEvent.type(sheet().getByLabelText(/Why are we not publishing it/), 'Old news now')
      await userEvent.click(sheet().getByRole('button', { name: 'Reject review' }))
    }

    expect(await sheet().findByText(line)).toBeInTheDocument()
  })

  it('says the server could not be reached on a failure', async () => {
    server.use(moderateReviewHandler(() => apiError(500, 'Boom')).handler)
    openSheet()

    await userEvent.click(sheet().getByRole('button', { name: 'Publish' }))

    expect(await sheet().findByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
  })
})

describe('ReviewSheet, read only (spec M5-08 AC-8)', () => {
  it('shows operations the review without any control', () => {
    openSheet(featuredReview, 'operations')

    expect(sheet().getByText(featuredReview.text)).toBeInTheDocument()
    expect(sheet().queryByRole('button', { name: /Publish|Reject/ })).not.toBeInTheDocument()
    expect(sheet().queryByRole('switch')).not.toBeInTheDocument()
  })
})
