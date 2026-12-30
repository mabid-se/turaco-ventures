import { Toaster } from '@/app/_components/ui/sonner'
import type { components } from '@/lib/api/generated/schema'
import type { QuickQuoteOpening } from '@/lib/quick-quote'
import {
  hotels,
  quoteCreatedHandler,
  quoteDuplicateHandler,
  quoteFieldErrorsHandler,
  quoteRateLimitedHandler,
  quoteServerErrorHandler,
} from '@/test/handlers/listings'
import { naranDepartures, naranListTrip, quoteOptions, quoteTripHandler } from '@/test/handlers/quote'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import QuickQuote from './QuickQuote'

type QuoteRequest = components['schemas']['CreateQuoteRequestDto']
type User = ReturnType<typeof userEvent.setup>

const apricot = hotels[0]!

const show = (opening: QuickQuoteOpening = {}) => {
  renderWithQuery(
    <>
      <QuickQuote options={quoteOptions} opening={opening} isProduction={false} />
      <Toaster />
    </>,
  )
  return userEvent.setup()
}

const heading = (name: string) => screen.getByRole('heading', { level: 3, name: new RegExp(`^${name}`) })
const choose = async (user: User, name: string | RegExp, option: string) => {
  await user.click(screen.getByRole('combobox', { name }))
  await user.click(screen.getByRole('option', { name: option }))
}
const optionsOf = async (user: User, name: string | RegExp) => {
  await user.click(screen.getByRole('combobox', { name }))
  const labels = screen.getAllByRole('option').map((option) => option.textContent)
  await user.keyboard('{Escape}')
  return labels
}
const next = (user: User) => user.click(screen.getByRole('button', { name: 'Next' }))
const send = (user: User) => user.click(screen.getByRole('button', { name: 'Send request' }))

/** Step 1 "not sure", step 2 as it opens, step 3 the details, step 4 Lahore on WhatsApp. */
const fillToSend = async (user: User) => {
  await choose(user, 'Which trip', 'My own trip, or not sure yet')
  await next(user)
  await next(user)
  await user.type(screen.getByRole('textbox', { name: 'Your name' }), 'Ayesha Khan')
  await user.type(screen.getByRole('textbox', { name: /^Phone/ }), '300 1234567')
  await next(user)
  await user.type(screen.getByRole('textbox', { name: 'Your city' }), 'Lahore')
  await user.click(screen.getByRole('radio', { name: 'WhatsApp' }))
}

// jsdom lacks the pointer capture the toast's swipe handling calls.
beforeAll(() => {
  Element.prototype.setPointerCapture = vi.fn()
  Element.prototype.releasePointerCapture = vi.fn()
  Element.prototype.hasPointerCapture = vi.fn(() => false)
})

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-10-20T08:00:00Z'))
  server.use(quoteTripHandler)
})
afterEach(() => {
  vi.useRealTimers()
  // Sonner keeps its toasts in one module-wide store: clear it, so a test never sees the last test's toast.
  toast.dismiss()
})

describe('QuickQuote steps (spec M4-07 AC-1 to AC-4)', () => {
  it('AC-1 shows four numbered steps and opens on "What you need"', () => {
    show()
    const steps = within(screen.getByRole('navigation', { name: 'Quote request steps' })).getAllByRole('button')
    expect(steps.map((step) => step.getAttribute('aria-label'))).toEqual([
      'Step 1: What you need',
      'Step 2: When and who',
      'Step 3: About you',
      'Step 4: How we reach you',
    ])
    expect(steps[0]).toHaveAttribute('aria-current', 'step')
    expect(steps[1]).toBeDisabled()
    expect(heading('What you need')).toBeInTheDocument()
  })

  it('AC-1 ticks a finished step, focuses the next heading and reopens a finished step with its answer', async () => {
    const user = show()
    await choose(user, 'Which trip', 'My own trip, or not sure yet')
    await next(user)
    expect(heading('When and who')).toHaveFocus()
    const first = screen.getByRole('button', { name: 'Step 1: What you need' })
    expect(first).toHaveAttribute('data-state', 'done')
    await user.click(first)
    expect(heading('What you need')).toHaveFocus()
    expect(screen.getByRole('combobox', { name: 'Which trip' })).toHaveTextContent('My own trip, or not sure yet')
  })

  it('AC-2 shows the list of the chosen request, with the "not sure" choice last', async () => {
    const user = show()
    expect((await optionsOf(user, 'Which trip')).at(-1)).toBe('My own trip, or not sure yet')
    await user.click(screen.getByRole('radio', { name: /A hotel/ }))
    expect(screen.queryByRole('combobox', { name: 'Which trip' })).not.toBeInTheDocument()
    const hotelList = await optionsOf(user, 'Which hotel')
    expect(hotelList[0]).toBe(apricot.name)
    expect(hotelList.at(-1)).toBe('Not sure, suggest one')
    await user.click(screen.getByRole('radio', { name: /Transport/ }))
    expect((await optionsOf(user, 'Which vehicle')).at(-1)).toBe('Not sure, suggest one')
  })

  it('AC-3 offers a trip its departures, and "Around when?" for its own dates', async () => {
    const user = show({ trip: naranListTrip.slug })
    await next(user)
    expect(await optionsOf(user, /^Departure/)).toEqual(['October 29th, 2026', 'November 12th, 2026', 'My own dates'])
    expect(screen.queryByRole('button', { name: /^Around when\?/ })).not.toBeInTheDocument()
    await choose(user, /^Departure/, 'My own dates')
    expect(screen.getByRole('button', { name: /^Around when\? \(optional\)/ })).toBeInTheDocument()
    expect(screen.getByRole('spinbutton', { name: /^Children/ })).toHaveAccessibleDescription('Under 10.')
  })

  it('AC-3 asks a hotel for nights and transport for days', async () => {
    const user = show({ need: 'hotel', hotel: apricot.id })
    await next(user)
    expect(screen.getByRole('button', { name: /^Around when\?/ })).toBeInTheDocument()
    expect(screen.getByRole('spinbutton', { name: /^Nights/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Back' }))
    await user.click(screen.getByRole('radio', { name: /Transport/ }))
    await choose(user, 'Which vehicle', 'Not sure, suggest one')
    await next(user)
    expect(screen.getByRole('spinbutton', { name: /^Days/ })).toBeInTheDocument()
  })

  it('AC-4 asks about you, then how we reach you', async () => {
    const user = show()
    await choose(user, 'Which trip', 'My own trip, or not sure yet')
    await next(user)
    await next(user)
    expect(screen.getByRole('textbox', { name: 'Your name' })).toBeRequired()
    expect(screen.getByRole('textbox', { name: /^Phone/ })).toBeRequired()
    expect(screen.getByRole('textbox', { name: 'Email (optional)' })).not.toBeRequired()
    await user.type(screen.getByRole('textbox', { name: 'Your name' }), 'Ayesha Khan')
    await user.type(screen.getByRole('textbox', { name: /^Phone/ }), '300 1234567')
    await next(user)
    expect(screen.getByRole('textbox', { name: 'Your city' })).toBeRequired()
    expect(screen.getByRole('radio', { name: 'WhatsApp' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'Call' })).not.toBeChecked()
    expect(screen.getByRole('textbox', { name: 'Note (optional)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send request' })).toBeInTheDocument()
  })
})

describe('QuickQuote and the profession (spec M9-11 AC-7)', () => {
  it('never asks for it, in any step', async () => {
    const user = show()
    const expectNoProfession = () => expect(screen.queryByLabelText(/profession/i)).not.toBeInTheDocument()
    expectNoProfession()
    await choose(user, 'Which trip', 'My own trip, or not sure yet')
    await next(user)
    expectNoProfession()
    await next(user)
    expect(heading('About you')).toBeInTheDocument()
    expectNoProfession()
    await user.type(screen.getByRole('textbox', { name: 'Your name' }), 'Ayesha Khan')
    await user.type(screen.getByRole('textbox', { name: /^Phone/ }), '300 1234567')
    await next(user)
    expect(heading('How we reach you')).toBeInTheDocument()
    expectNoProfession()
  })
})

describe('QuickQuote checks and sending (spec M4-07 AC-5 to AC-7)', () => {
  it('AC-5 marks the open step and sends nothing', async () => {
    const onBody = vi.fn()
    server.use(quoteCreatedHandler(onBody))
    const user = show()
    await next(user)
    expect(screen.getByRole('alert')).toHaveTextContent('Please check the marked fields.')
    expect(screen.getByText('Choose a trip, or "My own trip, or not sure yet"')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Which trip' })).toHaveFocus()
    await choose(user, 'Which trip', 'My own trip, or not sure yet')
    await next(user)
    await next(user)
    await next(user)
    expect(screen.getByText('Enter your name')).toBeInTheDocument()
    expect(heading('About you')).toBeInTheDocument()
    expect(onBody).not.toHaveBeenCalled()
  })

  it('AC-6 sends one request and thanks the guest with a summary', async () => {
    const bodies: QuoteRequest[] = []
    server.use(quoteCreatedHandler((body) => bodies.push(body)))
    const user = show({ trip: naranListTrip.slug, departure: '2026-10-29' })
    await next(user)
    await waitFor(() => expect(screen.getByRole('combobox', { name: /^Departure/ })).toHaveTextContent('October 29th'))
    await user.clear(screen.getByRole('spinbutton', { name: /^Children/ }))
    await user.type(screen.getByRole('spinbutton', { name: /^Children/ }), '1')
    await next(user)
    await user.type(screen.getByRole('textbox', { name: 'Your name' }), 'Ayesha Khan')
    await user.type(screen.getByRole('textbox', { name: /^Phone/ }), '300 1234567')
    await next(user)
    await user.type(screen.getByRole('textbox', { name: 'Your city' }), ' Lahore ')
    await user.click(screen.getByRole('radio', { name: 'WhatsApp' }))
    await send(user)
    expect(await screen.findByRole('heading', { name: 'Thank you, we have your request' })).toHaveFocus()
    expect(bodies).toHaveLength(1)
    expect(bodies[0]).toEqual({
      ...{ requestType: 'trip', tripId: naranListTrip.id, departureId: naranDepartures[0]!.id },
      ...{ travelStartDate: '2026-10-29', adults: 2, children: 1, name: 'Ayesha Khan', countryCode: '+92' },
      ...{ phoneNumber: '300 1234567', city: 'Lahore', preferredContact: 'whatsapp', website: '' },
      ...{ turnstileToken: expect.any(String), submissionKey: expect.any(String) },
    })
    expect(screen.getByText(/contact you on WhatsApp at \+92 300 1234567, usually within a day/)).toBeInTheDocument()
    expect(screen.getByText('October 29th, 2026')).toBeInTheDocument()
  })

  it('AC-6 is busy while sending and a retry keeps the submission key', async () => {
    const answer = holdAnswer()
    const keys: string[] = []
    server.use(
      http.post(/\/public\/quote-requests$/, async ({ request }) => {
        keys.push(((await request.json()) as QuoteRequest).submissionKey)
        await answer.held
        return HttpResponse.json({ statusCode: 500, message: 'Internal server error', errors: [] }, { status: 500 })
      }),
    )
    const user = show()
    await fillToSend(user)
    await send(user)
    expect(await screen.findByRole('button', { name: 'Sending…' })).toHaveAttribute('aria-disabled', 'true')
    answer.release()
    expect(await screen.findByText('We could not send your request')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Your city' })).toHaveValue('Lahore')
    await send(user)
    await waitFor(() => expect(keys).toHaveLength(2))
    expect(keys[1]).toBe(keys[0])
  })

  it('AC-7 says when the request was already sent, or sent too often', async () => {
    server.use(quoteDuplicateHandler)
    const user = show()
    await fillToSend(user)
    await send(user)
    expect(await screen.findByRole('heading', { name: 'We already have this request' })).toBeInTheDocument()
    expect(screen.getByText(/^You have already asked about a trip from this phone number/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Change details' }))
    server.use(quoteRateLimitedHandler)
    await user.click(screen.getByRole('button', { name: 'Step 4: How we reach you' }))
    await send(user)
    expect(await screen.findByText(/You have sent several requests in the last hour/)).toBeInTheDocument()
  })

  it('AC-7 opens the step of the first field the API names, and a failure keeps every answer', async () => {
    server.use(quoteFieldErrorsHandler([{ field: 'adults', message: 'Too many people' }]))
    const user = show()
    await fillToSend(user)
    await send(user)
    expect(await screen.findByText('Too many people')).toBeInTheDocument()
    expect(heading('When and who')).toBeInTheDocument()
    expect(screen.getByRole('spinbutton', { name: /^Adults/ })).toHaveFocus()
    server.use(quoteServerErrorHandler)
    await user.click(screen.getByRole('button', { name: 'Step 4: How we reach you' }))
    await send(user)
    expect(await screen.findByText('We could not send your request')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Your city' })).toHaveValue('Lahore')
  })
})
