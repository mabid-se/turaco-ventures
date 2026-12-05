import { Toaster } from '@/app/_components/ui/sonner'
import type { components } from '@/lib/api/generated/schema'
import { type QuoteOptions, tripLabel, vehicleLabel } from '@/lib/quote-page'
import { destinationList } from '@/test/handlers/destinations'
import {
  hotels,
  quoteDuplicateHandler,
  quoteFieldErrorsHandler,
  quoteNetworkErrorHandler,
  quoteRateLimitedHandler,
  quoteServerErrorHandler,
  vehicles,
} from '@/test/handlers/listings'
import {
  hunzaListTrip,
  naranListTrip,
  quoteOptions,
  quoteTripErrorHandler,
  quoteTripHandler,
  quoteWithNoteHandler,
} from '@/test/handlers/quote'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { stubTurnstile } from '@/test/turnstile'
import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import QuoteForm, { QuoteFormFromUrl } from './QuoteForm'

type QuoteRequest = components['schemas']['CreateQuoteRequestDto']
type User = ReturnType<typeof userEvent.setup>

const apricot = hotels[0]!
const corolla = vehicles.find((vehicle) => vehicle.type === 'car')!
const hunza = destinationList[0]!

type Props = { query?: string; options?: QuoteOptions; siteKey?: string; isProduction?: boolean }

const show = ({ query = '', options = quoteOptions, siteKey, isProduction = false }: Props = {}) => {
  renderWithQuery(
    <>
      <QuoteForm options={options} params={new URLSearchParams(query)} siteKey={siteKey} isProduction={isProduction} />
      <Toaster />
    </>,
  )
  return userEvent.setup()
}

const select = (name: string | RegExp) => screen.getByRole('combobox', { name })
/** Opens the searchable dropdown and clicks the option (spec M2-13). */
const choose = async (user: User, name: string | RegExp, option: string) => {
  await user.click(select(name))
  await user.click(screen.getByRole('option', { name: option }))
}
/** The dropdown's option labels: opened, read and closed again. */
const optionsOf = async (user: User, name: string | RegExp) => {
  await user.click(select(name))
  const labels = screen.getAllByRole('option').map((option) => option.textContent)
  await user.keyboard('{Escape}')
  return labels
}
const pickDate = async (user: User, field: string, day: RegExp) => {
  await user.click(screen.getByRole('button', { name: field }))
  const calendar = await screen.findByRole('dialog', { name: new RegExp(`^Choose the ${field.toLowerCase()}`) })
  await user.click(within(calendar).getByRole('button', { name: day }))
}
const next = (user: User) => user.click(screen.getByRole('button', { name: 'Continue' }))
const send = (user: User) => user.click(screen.getByRole('button', { name: 'Send request' }))
const fillTrip = async (user: User) => {
  await choose(user, /^Destination/, 'Hunza Valley')
  await user.type(screen.getByRole('spinbutton', { name: /Number of days/ }), '5')
}
const fillDetails = async (user: User) => {
  await user.type(screen.getByRole('textbox', { name: 'Your name' }), 'Ayesha Khan')
  await user.type(screen.getByRole('textbox', { name: 'Phone' }), '300 1234567')
}
const sendTrip = async (user: User) => {
  await fillTrip(user)
  await next(user)
  await fillDetails(user)
  await send(user)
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
  vi.unstubAllGlobals()
  // Sonner keeps its toasts in one module-wide store: clear it, so a test never sees the last test's toast.
  toast.dismiss()
})

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  useSearchParams: () => new URLSearchParams('need=hotel&destination=hunza-valley'),
}))

describe('QuoteFormFromUrl (spec M1-06 AC-2)', () => {
  it('reads the prefill from the page URL', () => {
    renderWithQuery(<QuoteFormFromUrl options={quoteOptions} isProduction={false} />)

    expect(screen.getByRole('radio', { name: 'A hotel' })).toBeChecked()
    expect(select(/^Destination/)).toHaveTextContent('Hunza Valley')
  })
})

describe('QuoteForm step 1, a trip (spec M1-06 AC-3)', () => {
  it('shows the trip fields with their defaults', async () => {
    const user = show()

    expect(screen.getByRole('heading', { name: 'What do you need?' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'A trip' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'A hotel' })).toHaveAccessibleDescription('Rooms only')
    expect(screen.getByRole('radio', { name: 'Transport' })).toHaveAccessibleDescription('A vehicle with a driver')
    expect(await optionsOf(user, /^Destination/)).toEqual([
      'Choose a destination',
      'Hunza Valley',
      'Naran & Kaghan Valley',
      'Skardu',
      'Swat Valley',
      'Somewhere else, or not sure yet',
    ])
    expect(await optionsOf(user, 'Trip (optional)')).toEqual([
      'No specific trip',
      'Naran, Kaghan & Babusar Top (3 days)',
      'Swat, Kalam & Malam Jabba (2 days)',
      'Hunza & Attabad Lake (5 days)',
    ])
    expect(screen.queryByRole('combobox', { name: 'Departure date' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start date' })).toHaveTextContent('Choose a date')
    expect(screen.getByRole('spinbutton', { name: /Number of days/ })).toHaveValue(null)
    expect(screen.getByRole('spinbutton', { name: 'Adults' })).toHaveValue(2)
    expect(screen.getByRole('spinbutton', { name: 'Children (under 12)' })).toHaveValue(0)
    expect(await optionsOf(user, 'Who is travelling (optional)')).toContain('Custom trip')
    expect(select('Starting from')).toHaveTextContent('Islamabad')
    expect(select('Hotel')).toHaveTextContent('Let us choose')
    await user.click(select('Hotel'))
    expect(screen.getByRole('group', { name: 'Hunza Valley' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Let us choose' })).toHaveAttribute('aria-checked', 'true')
    await user.keyboard('{Escape}')
    expect(select('Transport')).toHaveTextContent('Let us choose')
  })

  it('shows Where would you like to go for Somewhere else', async () => {
    const user = show()

    expect(screen.queryByRole('textbox', { name: 'Where would you like to go? (optional)' })).not.toBeInTheDocument()
    await choose(user, /^Destination/, 'Somewhere else, or not sure yet')

    expect(screen.getByRole('textbox', { name: 'Where would you like to go? (optional)' })).toHaveAttribute(
      'placeholder',
      'For example Shimshal or Kumrat Valley',
    )
  })

  it('Not decided yet clears and disables the start date', async () => {
    const user = show()
    await pickDate(user, 'Start date', /October 25th, 2026/)

    await user.click(screen.getByRole('checkbox', { name: 'Not decided yet' }))

    expect(screen.getByRole('button', { name: 'Start date' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Start date' })).toHaveTextContent('Choose a date')
  })

  it('fills the destination, days and city from a chosen trip, and asks Which city when it is not listed', async () => {
    const user = show()

    await choose(user, 'Trip (optional)', tripLabel(hunzaListTrip))

    expect(select(/^Destination/)).toHaveTextContent('Hunza Valley')
    expect(screen.getByRole('spinbutton', { name: /Number of days/ })).toHaveValue(5)
    expect(select('Starting from')).toHaveTextContent('Other city')
    expect(screen.getByRole('textbox', { name: 'Which city?' })).toHaveValue('Gilgit')
  })

  it('requires a destination and the days, and focuses the first invalid field', async () => {
    const user = show()

    await next(user)

    expect(await screen.findByText('Please check the marked fields.')).toBeInTheDocument()
    expect(select(/^Destination/)).toHaveAccessibleDescription(
      'Choose a destination, or "Somewhere else, or not sure yet"',
    )
    expect(screen.getByRole('spinbutton', { name: /Number of days/ })).toHaveAccessibleDescription(
      'Enter the number of days',
    )
    expect(select(/^Destination/)).toHaveFocus()
    expect(screen.queryByRole('heading', { name: 'Your details' })).not.toBeInTheDocument()
  })

  it('shows the partial-options line when a list failed', async () => {
    const user = show({ options: { ...quoteOptions, trips: null } })

    expect(
      screen.getByText('We could not load every option. Tell us in the notes, or ask on WhatsApp.'),
    ).toBeInTheDocument()
    expect(await optionsOf(user, 'Trip (optional)')).toEqual(['No specific trip'])
  })
})

describe('QuoteForm departures (spec M1-06 AC-4, Decision Q3)', () => {
  it('lists open departures, hides the start date while one is chosen and shows it for Other dates', async () => {
    const user = show()
    await choose(user, 'Trip (optional)', tripLabel(naranListTrip))

    await waitFor(() => expect(select('Departure date')).toBeEnabled())
    expect(await optionsOf(user, 'Departure date')).toEqual([
      'Choose a date',
      'October 29th, 2026 (Thursday)',
      'November 12th, 2026 (Thursday)',
      'Other dates (private trip)',
    ])
    expect(select('Departure date')).toHaveAccessibleDescription(
      'This trip leaves on fixed dates. Choose one, or ask for your own dates.',
    )

    await choose(user, 'Departure date', 'October 29th, 2026 (Thursday)')
    expect(screen.queryByRole('button', { name: 'Start date' })).not.toBeInTheDocument()

    await choose(user, 'Departure date', 'Other dates (private trip)')
    expect(screen.getByRole('button', { name: 'Start date' })).toBeInTheDocument()
  })

  it('shows Loading dates while the trip loads', async () => {
    server.use(
      http.get('*/api/v1/public/trips/:slug', async () => {
        await delay('infinite')
        return HttpResponse.json({})
      }),
    )
    const user = show()

    await choose(user, 'Trip (optional)', tripLabel(naranListTrip))

    expect(select('Departure date')).toBeDisabled()
    expect(select('Departure date')).toHaveTextContent('Loading dates…')
  })

  it('chooses the departure from the link', async () => {
    show({ query: `need=trip&trip=${naranListTrip.slug}&departure=2026-10-29` })

    await waitFor(() => expect(select('Departure date')).toHaveTextContent('October 29th, 2026 (Thursday)'))
    expect(select(/^Destination/)).toHaveTextContent('Naran & Kaghan Valley')
  })

  it('keeps an unmatched date as the start date with the hint', async () => {
    show({ query: `trip=${naranListTrip.slug}&departure=2026-11-05` })

    expect(
      await screen.findByText(
        'We could not find a departure on November 5th, 2026. We kept it as your start date and will confirm the dates with you.',
      ),
    ).toBeInTheDocument()
    expect(select('Departure date')).toHaveTextContent('Choose a date')
    expect(screen.getByRole('button', { name: 'Start date' })).toHaveTextContent('November 5th, 2026')
  })

  it('hides the select and shows the start date when the dates cannot be loaded', async () => {
    server.use(quoteTripErrorHandler)
    const user = show()

    await choose(user, 'Trip (optional)', tripLabel(naranListTrip))

    expect(
      await screen.findByText('We could not load the dates of this trip. Choose a start date, or ask on WhatsApp.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Departure date' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start date' })).toBeInTheDocument()
  })
})

describe('QuoteForm step 1, a hotel or transport (spec M1-06 AC-5)', () => {
  it('asks the destination and lists its hotels after Let us choose a hotel', async () => {
    const user = show({ query: 'need=hotel&destination=hunza-valley' })

    expect(screen.getByRole('radio', { name: 'A hotel' })).toBeChecked()
    expect(select(/^Destination/)).toHaveTextContent('Hunza Valley')
    expect(await optionsOf(user, 'Hotel')).toEqual([
      'Let us choose a hotel',
      'Apricot Garden Hotel',
      'Attabad Lakeside Huts',
    ])
    expect(screen.queryByRole('combobox', { name: 'Room type' })).not.toBeInTheDocument()

    await choose(user, 'Hotel', 'Apricot Garden Hotel')
    expect(await optionsOf(user, 'Room type')).toEqual([
      'Let us choose',
      'Standard double (2 people)',
      'Family room (4 people)',
    ])
  })

  it('offers only Let us choose a hotel where none are listed', async () => {
    const user = show({ query: 'need=hotel&destination=skardu' })

    expect(await optionsOf(user, 'Hotel')).toEqual(['Let us choose a hotel'])
    expect(screen.getByText('We have no listed hotels here yet. We will find one for you.')).toBeInTheDocument()
  })

  it('clears a hotel of another destination', async () => {
    const user = show({ query: `need=hotel&hotel=${apricot.id}` })
    expect(select('Hotel')).toHaveTextContent(apricot.name)

    await choose(user, /^Destination/, 'Swat Valley')

    expect(select('Hotel')).toHaveTextContent('Let us choose a hotel')
  })

  it('keeps the hotel request working when the hotels failed', async () => {
    const user = show({ query: 'need=hotel&destination=hunza-valley', options: { ...quoteOptions, hotels: null } })

    expect(await optionsOf(user, 'Hotel')).toEqual(['Let us choose a hotel'])
    expect(screen.getByRole('button', { name: 'Continue' })).not.toHaveAttribute('aria-disabled')
  })

  it('shows the vehicle select and requires a vehicle', async () => {
    const user = show({ query: 'need=transport' })

    expect((await optionsOf(user, /^Vehicle/))[0]).toBe('Choose a vehicle')
    expect(await optionsOf(user, /^Vehicle/)).toContain('Toyota Corolla (Car, up to 3)')
    expect(select('Pickup city')).toHaveTextContent('Islamabad')
    await next(user)

    await waitFor(() => expect(select(/^Vehicle/)).toHaveAccessibleDescription('Choose a vehicle'))
  })

  it('shows the vehicle failure and empty lines and blocks Continue', async () => {
    const user = show({ query: 'need=transport', options: { ...quoteOptions, vehicles: null } })

    expect(screen.getByText('We could not load the vehicles right now.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute('href', 'https://wa.me/923053554532')
    expect(screen.getByRole('button', { name: 'Continue' })).toHaveAttribute('aria-disabled', 'true')
    await next(user)
    expect(screen.queryByRole('heading', { name: 'Your details' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'A trip' }))
    expect(screen.getByRole('button', { name: 'Continue' })).not.toHaveAttribute('aria-disabled')
  })

  it("keeps each request's values when switching", async () => {
    const user = show()
    await choose(user, /^Destination/, 'Skardu')
    await user.click(screen.getByRole('radio', { name: 'Transport' }))
    await choose(user, /^Vehicle/, vehicleLabel(corolla))

    await user.click(screen.getByRole('radio', { name: 'A trip' }))
    expect(select(/^Destination/)).toHaveTextContent('Skardu')
    await user.click(screen.getByRole('radio', { name: 'Transport' }))
    expect(select(/^Vehicle/)).toHaveTextContent(vehicleLabel(corolla))
  })
})

describe('QuoteForm steps (spec M1-06 AC-6, AC-7)', () => {
  it('shows the step indicator, moves to Your details and back with the values kept', async () => {
    const user = show()
    const steps = within(screen.getByRole('list', { name: 'Steps' })).getAllByRole('listitem')
    expect(steps[0]).toHaveTextContent('What you need')
    expect(steps[0]).toHaveAttribute('aria-current', 'step')
    expect(screen.getByText('Step 1 of 2: what you need.')).toBeInTheDocument()

    await fillTrip(user)
    await next(user)

    expect(screen.getByRole('heading', { name: 'Your details' })).toHaveFocus()
    expect(screen.getByText('Step 2 of 2: your details.')).toBeInTheDocument()
    expect(steps[0]).not.toHaveAttribute('aria-current')
    expect(steps[1]).toHaveTextContent('Your details')
    expect(steps[1]).toHaveAttribute('aria-current', 'step')

    await user.type(screen.getByRole('textbox', { name: 'Your name' }), 'Ayesha Khan')
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByRole('heading', { name: 'What do you need?' })).toHaveFocus()
    expect(select(/^Destination/)).toHaveTextContent('Hunza Valley')

    await next(user)
    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveValue('Ayesha Khan')
  })

  it('Enter in step 1 continues and never sends', async () => {
    const onBody = vi.fn()
    server.use(quoteWithNoteHandler(onBody))
    const user = show()
    await choose(user, /^Destination/, 'Hunza Valley')

    await user.type(screen.getByRole('spinbutton', { name: /Number of days/ }), '5{Enter}')

    expect(await screen.findByRole('heading', { name: 'Your details' })).toBeInTheDocument()
    expect(onBody).not.toHaveBeenCalled()
  })

  it('shows the details fields with Your city and checks them', async () => {
    const user = show()
    await fillTrip(user)
    await next(user)

    expect(screen.getByText('So we can send your quote. We never share your number.')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Phone' })).toHaveAccessibleDescription(
      'Pakistani or international number. We reply on it.',
    )
    expect(screen.getByRole('textbox', { name: 'Notes (optional)' })).toHaveAttribute(
      'placeholder',
      'Budget, special requests, anything we should know',
    )
    await user.type(screen.getByRole('textbox', { name: 'Your city (optional)' }), 'x'.repeat(121))
    await send(user)

    expect(await screen.findByText('Use at most 120 characters')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveFocus()
    expect(screen.getByText('No payment now.')).toBeInTheDocument()
  })

  it('sends nothing without a Turnstile key in production', async () => {
    const user = show({ isProduction: true })
    await fillTrip(user)
    await next(user)

    expect(screen.getByText('The form is not available right now. Send your request on')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send request' })).toBeDisabled()
  })
})

describe('QuoteForm sends one request (spec M1-06 AC-8, AC-9)', () => {
  it('sends the trip once and shows the thank-you message with the add-on note', async () => {
    const bodies: QuoteRequest[] = []
    server.use(quoteWithNoteHandler((body) => bodies.push(body)))
    const user = show()

    await sendTrip(user)

    const thanks = await screen.findByRole('heading', { name: 'Thank you, we have your request' })
    expect(thanks).toHaveFocus()
    expect(bodies).toHaveLength(1)
    expect(bodies[0]).toMatchObject({
      requestType: 'trip',
      destinationId: hunza.id,
      days: 5,
      startCity: 'Islamabad',
      adults: 2,
      children: 0,
      name: 'Ayesha Khan',
      countryCode: '+92',
      phoneNumber: '300 1234567',
      preferredContact: 'whatsapp',
      submissionKey: expect.any(String),
    })
    expect(
      screen.getByText('We will contact you on WhatsApp at +92 300 1234567 with your quote in PKR. No payment now.'),
    ).toBeInTheDocument()
    const summary = screen.getByRole('definition', { name: 'Destination' })
    expect(summary).toHaveTextContent('Hunza Valley')
    expect(screen.getByRole('definition', { name: 'Start date' })).toHaveTextContent('Not decided yet')
    expect(
      screen.getByText('This request does not include hotels or vehicles; they are optional add-ons.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Chat on WhatsApp' })).toHaveAttribute('href', 'https://wa.me/923053554532')
    expect(screen.getByRole('link', { name: 'Browse trips' })).toHaveAttribute('href', '/trips')
    expect(screen.queryByRole('list', { name: 'Steps' })).not.toBeInTheDocument()
  })

  it('shows the add-on note only when the API sends it', async () => {
    server.use(quoteWithNoteHandler())
    const user = show()
    await choose(user, 'Transport', vehicleLabel(corolla))

    await sendTrip(user)

    await screen.findByRole('heading', { name: 'Thank you, we have your request' })
    expect(screen.queryByText(/optional add-ons/)).not.toBeInTheDocument()
  })

  it('sends Let us choose a hotel with the destination and rooms', async () => {
    const bodies: QuoteRequest[] = []
    server.use(quoteWithNoteHandler((body) => bodies.push(body)))
    const user = show({ query: 'need=hotel&destination=skardu' })
    await pickDate(user, 'Check-in', /October 25th, 2026/)
    await pickDate(user, 'Check-out', /October 27th, 2026/)
    await next(user)
    await fillDetails(user)
    await send(user)

    await screen.findByRole('heading', { name: 'Thank you, we have your request' })
    expect(bodies[0]).toMatchObject({ requestType: 'hotel', destinationId: destinationList[2]!.id, rooms: 1 })
    expect(bodies[0]).not.toHaveProperty('hotels')
    expect(screen.getByRole('definition', { name: 'Hotel' })).toHaveTextContent('Let us choose a hotel')
  })

  it('keeps the submission key across a failure and Try again, and makes a new one for Send another request', async () => {
    const keys: string[] = []
    let fail = true
    server.use(
      http.post('*/api/v1/public/quote-requests', async ({ request }) => {
        keys.push(((await request.json()) as QuoteRequest).submissionKey)
        if (fail) return HttpResponse.error()
        return HttpResponse.json({ data: { leadId: 'lead', requestType: 'trip' } }, { status: 201 })
      }),
    )
    const user = show()
    await sendTrip(user)

    expect(await screen.findByText('We could not send your request')).toBeInTheDocument()
    expect(
      screen.getByText('Your details are still on the page. Try again, or send them on WhatsApp.'),
    ).toBeInTheDocument()
    fail = false
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    await screen.findByRole('heading', { name: 'Thank you, we have your request' })
    expect(keys).toHaveLength(2)
    expect(keys[1]).toBe(keys[0])

    await user.click(screen.getByRole('button', { name: 'Send another request' }))
    expect(screen.getByRole('heading', { name: 'What do you need?' })).toHaveFocus()
    expect(select(/^Destination/)).toHaveTextContent('Choose a destination')
    await sendTrip(user)
    await screen.findByRole('heading', { name: 'Thank you, we have your request' })
    expect(keys[2]).not.toBe(keys[0])
  })
})

describe('QuoteForm other answers (spec M1-06 AC-10)', () => {
  it('shows We already have this request, and Change details keeps the values', async () => {
    server.use(quoteDuplicateHandler)
    const user = show()
    await sendTrip(user)

    expect(await screen.findByRole('heading', { name: 'We already have this request' })).toHaveFocus()
    expect(
      screen.getByText(
        'You have already asked about Hunza Valley from this phone number. We are working on it and will contact you, so there is no need to send it again.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Message us on WhatsApp' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Change details' }))
    expect(screen.getByRole('heading', { name: 'What do you need?' })).toHaveFocus()
    expect(select(/^Destination/)).toHaveTextContent('Hunza Valley')
  })

  it('shows the 429 alert and keeps the values', async () => {
    server.use(quoteRateLimitedHandler)
    const user = show()
    await sendTrip(user)

    expect(
      await screen.findByText(
        'You have sent several requests in the last hour. Please try again later, or send your request on',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveValue('Ayesha Khan')
    expect(screen.getByRole('button', { name: 'Send request' })).toBeEnabled()
  })

  it('maps step 1 errors back to step 1', async () => {
    server.use(quoteFieldErrorsHandler([{ field: 'days', message: 'days must not be greater than 365' }]))
    const user = show()
    await sendTrip(user)

    const days = await screen.findByRole('spinbutton', { name: /Number of days/ })
    await waitFor(() => expect(days).toHaveFocus())
    expect(days).toHaveAccessibleDescription('days must not be greater than 365')
  })

  it('maps step 2 errors on step 2', async () => {
    server.use(quoteFieldErrorsHandler([{ field: 'turnstileToken', message: 'Invalid token' }]))
    const turnstile = stubTurnstile()
    const user = show({ siteKey: '1x00000000000000000000AA' })
    await fillTrip(user)
    await next(user)
    await fillDetails(user)
    turnstile.solve('token-a')
    await send(user)

    expect(await screen.findByText('The security check failed. Please try again.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Your details' })).toBeInTheDocument()
  })

  it('shows the failure toast on a 500 and on a 400 without known fields', async () => {
    server.use(quoteServerErrorHandler)
    const user = show()
    await sendTrip(user)
    expect(await screen.findAllByText('We could not send your request')).toHaveLength(1)

    // Clear the first toast, so the second send's toast is the only one on the page.
    act(() => {
      toast.dismiss()
    })
    await waitFor(() => expect(screen.queryByText('We could not send your request')).not.toBeInTheDocument())
    server.use(quoteFieldErrorsHandler([{ field: 'mystery', message: 'Bad' }]))
    await send(user)
    expect(await screen.findAllByText('We could not send your request')).toHaveLength(1)
    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveValue('Ayesha Khan')
  })

  it('shows Sending… while the request is on its way', async () => {
    // The answer waits until the busy state was checked, so a slow test run cannot skip past it.
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    server.use(quoteNetworkErrorHandler)
    server.use(
      http.post('*/api/v1/public/quote-requests', async () => {
        await gate
        return HttpResponse.json({ data: { leadId: 'lead', requestType: 'trip' } }, { status: 201 })
      }),
    )
    const user = show()
    await sendTrip(user)

    expect(screen.getByRole('button', { name: 'Sending…' })).toHaveAttribute('aria-disabled', 'true')
    release()
    await screen.findByRole('heading', { name: 'Thank you, we have your request' })
  })
})
