import { Toaster } from '@/app/_components/ui/sonner'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { serverError } from '@/test/handlers/account'
import {
  deleteReviewHandler,
  myReview,
  myReviewsHandler,
  publishedReview,
  rejectedReview,
  updateReviewHandler,
} from '@/test/handlers/reviews'
import { page } from '@/test/handlers/staff'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import MyReviews from './MyReviews'

vi.mock('next/navigation', () => ({
  usePathname: () => '/account/reviews',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}))
afterEach(() => toast.dismiss())

const AMNA = { name: 'Amna Siddiqui', city: 'Lahore' }
const ALL = [myReview(), rejectedReview, publishedReview]
const renderList = (rows = ALL, total = rows.length) => {
  let shown = rows
  const list = myReviewsHandler(() => HttpResponse.json(page(shown, { total: shown === rows ? total : shown.length })))
  server.use(list.handler)
  renderWithQuery(
    <>
      <MyReviews user={AMNA} />
      <Toaster />
    </>,
  )
  return { list, show: (next: typeof rows) => (shown = next) }
}
const cards = async () => within(await screen.findByRole('list', { name: 'Your reviews' })).getAllByRole('listitem')

describe('MyReviews, the cards (spec M5-07 AC-1 to AC-3)', () => {
  it('says how many reviews and when they go live (AC-1)', async () => {
    renderList(ALL, 4)

    expect(
      await screen.findByText(
        '4 reviews, newest first. We check each one before it goes live, usually within two working days.',
      ),
    ).toBeInTheDocument()
  })

  it('shows each review with its kind, status, stars, text, month and dates (AC-2)', async () => {
    renderList()

    const [pending, rejected, published] = await cards()
    const first = within(pending!)
    expect(first.getByText('Trip review')).toBeInTheDocument()
    expect(first.getByText('Hunza & Attabad Lake in winter')).toBeInTheDocument()
    expect(first.getByText('Pending')).toBeInTheDocument()
    expect(first.getByRole('img', { name: '5 out of 5 stars' })).toBeInTheDocument()
    expect(first.getByText(myReview().text)).toBeInTheDocument()
    expect(first.getByText('Travelled in October 2026')).toBeInTheDocument()
    expect(first.getByText('Sent December 8th, 2026')).toBeInTheDocument()
    expect(first.queryByText('Travelled with us')).not.toBeInTheDocument()
    expect(within(rejected!).getByText('Rejected')).toBeInTheDocument()
    const last = within(published!)
    expect(last.getByText('General review')).toBeInTheDocument()
    expect(last.getByText('Turaco Ventures in general')).toBeInTheDocument()
    expect(last.getByText('Published')).toBeInTheDocument()
    expect(last.getByText('Published August 14th, 2026')).toBeInTheDocument()
    expect(last.getByText('Travelled with us')).toBeInTheDocument()
  })

  it('explains a rejection and locks a published review (AC-3)', async () => {
    renderList()

    const [pending, rejected, published] = await cards()
    const why = within(rejected!)
    expect(why.getByText('Why we did not publish it')).toBeInTheDocument()
    expect(why.getByText("Please leave out the driver's phone number.")).toBeInTheDocument()
    expect(why.getByText('Edit it and it comes back to us for another look.')).toBeInTheDocument()
    expect(why.getByRole('button', { name: /^Edit/ })).toBeInTheDocument()
    expect(within(pending!).getByRole('button', { name: /^Delete/ })).toBeInTheDocument()
    const locked = within(published!)
    expect(locked.getByText('Published reviews cannot be changed.')).toBeInTheDocument()
    expect(locked.queryByRole('button', { name: /^(Edit|Delete)/ })).not.toBeInTheDocument()
  })
})

describe('MyReviews, the states (spec M5-07 UI states)', () => {
  it('invites a first review when there are none', async () => {
    renderList([])

    expect(await screen.findByRole('heading', { name: 'No reviews yet' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Back from a trip? A few honest lines help other families choose. We read every review before it goes live.',
      ),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Write a review' }))
    expect(await screen.findByRole('dialog', { name: 'Write a review' })).toBeInTheDocument()
  })

  it('shows skeletons, then an error with Try again', async () => {
    let fail = true
    server.use(myReviewsHandler(() => (fail ? serverError() : HttpResponse.json(page(ALL)))).handler)
    renderWithQuery(<MyReviews user={AMNA} />)

    expect(screen.getByRole('status', { name: 'Loading your reviews' })).toBeInTheDocument()
    expect(await screen.findByText('We could not load your reviews')).toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('list', { name: 'Your reviews' })).toBeInTheDocument()
  })
})

describe('MyReviews, edit and delete (spec M5-07 AC-8, AC-9)', () => {
  it('edits a review in the dialog, filled in (AC-8)', async () => {
    renderList()
    server.use(updateReviewHandler().handler)

    const [pending] = await cards()
    await userEvent.click(within(pending!).getByRole('button', { name: /^Edit/ }))

    const edit = within(await screen.findByRole('dialog', { name: 'Edit your review' }))
    expect(edit.getByLabelText('Your review')).toHaveValue(myReview().text)
    await userEvent.click(edit.getByRole('button', { name: 'Save review' }))
    expect(await screen.findByText('Review saved')).toBeInTheDocument()
  })

  it('asks first, deletes once while "Deleting…" and the card goes (AC-9)', async () => {
    const { held, release } = holdAnswer()
    const { show } = renderList()
    const remove = deleteReviewHandler(async () => {
      await held
      show([rejectedReview, publishedReview])
      return new HttpResponse(null, { status: 204 })
    })
    server.use(remove.handler)

    const [pending] = await cards()
    await userEvent.click(within(pending!).getByRole('button', { name: /^Delete/ }))
    const confirm = within(await screen.findByRole('alertdialog', { name: 'Delete this review?' }))
    expect(confirm.getByText('Hunza & Attabad Lake in winter')).toBeInTheDocument()
    expect(
      confirm.getByText('It is gone for good. You can write a new review of this trip afterwards.'),
    ).toBeInTheDocument()
    expect(confirm.getByRole('button', { name: 'Keep it' })).toBeInTheDocument()
    await userEvent.click(confirm.getByRole('button', { name: 'Delete review' }))

    expect(await screen.findByRole('button', { name: 'Deleting…' })).toBeDisabled()
    release()
    await vi.waitFor(async () => expect(await cards()).toHaveLength(2))
    expect(remove.requests).toHaveLength(1)
  })

  it('says a published review cannot be changed on 409 and reloads (AC-10)', async () => {
    const { list } = renderList()
    server.use(deleteReviewHandler(() => apiError(409, 'Published')).handler)

    const [pending] = await cards()
    const before = list.requests.length
    await userEvent.click(within(pending!).getByRole('button', { name: /^Delete/ }))
    await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Delete review' }))

    expect(await screen.findByText('Published reviews cannot be changed')).toBeInTheDocument()
    await vi.waitFor(() => expect(list.requests.length).toBeGreaterThan(before))
  })
})
