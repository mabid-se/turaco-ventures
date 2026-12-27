import { Toaster } from '@/app/_components/ui/sonner'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { featuredTrips } from '@/test/handlers/public'
import { createReviewHandler, HUNZA_TRIP, myReview, updateReviewHandler } from '@/test/handlers/reviews'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import ReviewDialog from './ReviewDialog'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }) }))
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T08:00:00Z'))
})
afterEach(() => {
  vi.useRealTimers()
  toast.dismiss()
})

const AMNA = { name: 'Amna Siddiqui', city: 'Lahore' }
const TEXT = 'The guide was patient with our children and the hotel was warm.'
type Props = Partial<Parameters<typeof ReviewDialog>[0]>
const renderDialog = async (props: Props = {}) => {
  const view = renderWithQuery(
    <>
      <ReviewDialog open onOpenChange={vi.fn()} user={AMNA} {...props} />
      <Toaster />
    </>,
  )
  // The form's code loads when the dialog opens (spec M7-02 AC-6), so it appears a moment later.
  await screen.findByRole('button', { name: /^(Send|Save) review$/ }, { timeout: 5000 })
  return view
}
const dialog = () => within(screen.getByRole('dialog'))
const writeValid = async () => {
  await userEvent.click(dialog().getByRole('radio', { name: 'Excellent' }))
  await userEvent.type(dialog().getByLabelText('Your review'), TEXT)
}

describe('ReviewDialog, writing (spec M5-07 AC-4 to AC-7)', () => {
  it('asks for the trip, stars, text and month, and says how the name shows (AC-4)', async () => {
    await renderDialog()

    expect(screen.getByRole('dialog', { name: 'Write a review' })).toBeInTheDocument()
    await userEvent.click(dialog().getByRole('combobox', { name: 'Trip (optional)' }))
    const trips = await screen.findAllByRole('option')
    expect(trips.map((option) => option.textContent)).toEqual([
      'No trip: a review of Turaco Ventures',
      ...featuredTrips.map((trip) => trip.title),
    ])
    await userEvent.keyboard('{Escape}')
    expect(
      within(dialog().getByRole('radiogroup', { name: 'Your rating' }))
        .getAllByRole('radio')
        .map((star) => star.getAttribute('aria-label')),
    ).toEqual(['Poor', 'Fair', 'Good', 'Very good', 'Excellent'])
    expect(dialog().getByLabelText('Your review')).toBeInTheDocument()
    await userEvent.click(dialog().getByRole('combobox', { name: 'When did you travel? (optional)' }))
    const months = (await screen.findAllByRole('option')).map((option) => option.textContent)
    expect(months.slice(0, 3)).toEqual(['Not sure', 'December 2026', 'November 2026'])
    expect(months.at(-1)).toBe('January 2026')
    await userEvent.keyboard('{Escape}')
    expect(
      dialog().getByText(/Shown as Amna S\. from Lahore\. We never show your phone or email\./),
    ).toBeInTheDocument()
    expect(dialog().getByRole('link', { name: 'Change your city' })).toHaveAttribute('href', '/account/profile')
  })

  it('is a card with a gap around it on phones (spec M9-06 AC-2)', async () => {
    await renderDialog()

    expect(screen.getByRole('dialog')).toHaveClass('inset-x-4', 'bottom-4', 'rounded-2xl', 'max-h-viewport-lg')
    expect(screen.getByRole('dialog')).not.toHaveClass('rounded-b-none')
  })

  it('leaves out the city when the profile has none (UI states)', async () => {
    await renderDialog({ user: { name: 'Amna Siddiqui', city: null } })

    expect(dialog().getByText(/Shown as Amna S\. We never show your phone or email\./)).toBeInTheDocument()
  })

  it('shows the field rules and sends nothing (AC-5)', async () => {
    const create = createReviewHandler()
    server.use(create.handler)
    await renderDialog()

    await userEvent.type(dialog().getByLabelText('Your review'), 'Too short')
    await userEvent.click(dialog().getByRole('button', { name: 'Send review' }))

    expect(await dialog().findByText('Pick 1 to 5 stars')).toBeInTheDocument()
    expect(dialog().getByText('Write at least 20 characters.')).toBeInTheDocument()
    expect(dialog().getByLabelText('Your review')).toHaveAttribute('aria-invalid', 'true')
    expect(create.requests).toHaveLength(0)
  })

  it('sends once while "Sending…", then thanks the customer (AC-6)', async () => {
    const { held, release } = holdAnswer()
    const create = createReviewHandler(async () => {
      await held
      return HttpResponse.json(myReview(), { status: 201 })
    })
    server.use(create.handler)
    await renderDialog()

    await userEvent.click(dialog().getByRole('combobox', { name: 'Trip (optional)' }))
    await userEvent.click(await screen.findByRole('option', { name: featuredTrips[0]!.title }))
    await writeValid()
    await userEvent.click(dialog().getByRole('combobox', { name: 'When did you travel? (optional)' }))
    await userEvent.click(await screen.findByRole('option', { name: 'October 2026' }))
    await userEvent.click(dialog().getByRole('button', { name: 'Send review' }))

    expect(await dialog().findByRole('button', { name: 'Sending…' })).toBeDisabled()
    release()
    expect(await dialog().findByRole('heading', { name: 'Thank you' })).toBeInTheDocument()
    expect(
      dialog().getByText(
        'Thanks, Amna. We read every review before it goes live; it shows under My reviews meanwhile.',
      ),
    ).toBeInTheDocument()
    expect(dialog().getByRole('link', { name: 'See My reviews' })).toHaveAttribute('href', '/account/reviews')
    expect(await Promise.all(create.requests.map((request) => request.json()))).toEqual([
      { rating: 5, text: TEXT, tripId: featuredTrips[0]!.id, travelMonth: '2026-10' },
    ])
  })

  it('fixes the trip when opened from a trip page (AC-7)', async () => {
    const create = createReviewHandler()
    server.use(create.handler)
    await renderDialog({ trip: { id: HUNZA_TRIP.id, title: HUNZA_TRIP.title } })

    expect(dialog().queryByRole('combobox', { name: 'Trip (optional)' })).not.toBeInTheDocument()
    expect(dialog().getByText(HUNZA_TRIP.title)).toBeInTheDocument()
    await writeValid()
    await userEvent.click(dialog().getByRole('button', { name: 'Send review' }))

    await dialog().findByRole('heading', { name: 'Thank you' })
    expect(await create.requests[0]!.json()).toEqual({ rating: 5, text: TEXT, tripId: HUNZA_TRIP.id })
  })

  it('puts API field errors under their fields (AC-5)', async () => {
    server.use(
      createReviewHandler(() =>
        HttpResponse.json(
          {
            statusCode: 400,
            message: 'Invalid',
            errors: [{ field: 'text', message: 'Please leave out phone numbers.' }],
          },
          { status: 400 },
        ),
      ).handler,
    )
    await renderDialog()

    await writeValid()
    await userEvent.click(dialog().getByRole('button', { name: 'Send review' }))

    expect(await dialog().findByText('Please leave out phone numbers.')).toBeInTheDocument()
  })
})

describe('ReviewDialog, refused and failed (spec M5-07 AC-10)', () => {
  it.each([
    [409, { trip: { id: HUNZA_TRIP.id, title: HUNZA_TRIP.title } }, 'You have already reviewed this trip'],
    [409, {}, 'You have already posted a general review'],
    [404, {}, 'Trip not found. It is no longer on the website: pick another trip, or none.'],
    [429, {}, 'Too many reviews today. Please try again tomorrow.'],
    [500, {}, 'We could not reach the server. Please try again in a minute.'],
  ] as const)('explains a %i and keeps the values', async (status, props, line) => {
    server.use(createReviewHandler(() => apiError(status, 'Refused')).handler)
    await renderDialog(props)

    await writeValid()
    await userEvent.click(dialog().getByRole('button', { name: 'Send review' }))

    expect(await dialog().findByRole('alert')).toHaveTextContent(line)
    expect(dialog().getByLabelText('Your review')).toHaveValue(TEXT)
  })

  it('offers My reviews after a 409', async () => {
    server.use(createReviewHandler(() => apiError(409, 'Already')).handler)
    await renderDialog()

    await writeValid()
    await userEvent.click(dialog().getByRole('button', { name: 'Send review' }))

    expect(await dialog().findByRole('link', { name: 'See My reviews' })).toHaveAttribute('href', '/account/reviews')
  })
})

describe('ReviewDialog, editing (spec M5-07 AC-8)', () => {
  it('opens filled in with the trip locked and saves once', async () => {
    const update = updateReviewHandler()
    const onOpenChange = vi.fn()
    server.use(update.handler)
    await renderDialog({ review: myReview(), onOpenChange })

    expect(screen.getByRole('dialog', { name: 'Edit your review' })).toBeInTheDocument()
    expect(dialog().getByText('The trip cannot be changed.')).toBeInTheDocument()
    expect(dialog().getByText(HUNZA_TRIP.title)).toBeInTheDocument()
    expect(dialog().getByRole('radio', { name: 'Excellent' })).toBeChecked()
    expect(dialog().getByRole('combobox', { name: 'When did you travel? (optional)' })).toHaveTextContent(
      'October 2026',
    )
    await userEvent.click(dialog().getByRole('radio', { name: 'Very good' }))
    await userEvent.click(dialog().getByRole('button', { name: 'Save review' }))

    expect(await screen.findByText('Review saved')).toBeInTheDocument()
    expect(screen.getByText('Saved. It goes back for a quick check before it shows again.')).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({ rating: 4, text: myReview().text, travelMonth: '2026-10' })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('says a published review cannot be changed on 409', async () => {
    server.use(updateReviewHandler(() => apiError(409, 'Published')).handler)
    await renderDialog({ review: myReview() })

    await userEvent.click(dialog().getByRole('button', { name: 'Save review' }))

    expect(await dialog().findByRole('alert')).toHaveTextContent('Published reviews cannot be changed')
  })
})
