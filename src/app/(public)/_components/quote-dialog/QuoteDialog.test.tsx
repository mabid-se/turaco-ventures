import { useQuoteDialog, type QuoteItem } from '@/hooks/use-quote-dialog'
import type { components } from '@/lib/api/generated/schema'
import { naranHotels } from '@/test/handlers/destinations'
import {
  hotels,
  quoteCreatedHandler,
  quoteDuplicateHandler,
  quoteFieldErrorsHandler,
  quoteNetworkErrorHandler,
  quoteRateLimitedHandler,
  quoteRequestsUrl,
  vehicles,
} from '@/test/handlers/listings'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import QuoteDialog from './QuoteDialog'

type QuoteRequest = components['schemas']['CreateQuoteRequestDto']

const apricot = hotels[0]!
const attabad = hotels[1]!
const batakundi = naranHotels[1]!
const corolla = vehicles.find((vehicle) => vehicle.type === 'car')!

const OPENERS: { label: string; item: QuoteItem }[] = [
  { label: 'Quote Apricot', item: { kind: 'hotel', hotel: apricot } },
  { label: 'Quote Attabad', item: { kind: 'hotel', hotel: attabad } },
  { label: 'Quote Batakundi', item: { kind: 'hotel', hotel: batakundi } },
  { label: 'Quote Corolla', item: { kind: 'vehicle', vehicle: corolla } },
]

/** A page with one dialog and a button per item, as the hotels and transport pages use it. */
const Page = ({ isProduction = false }: { isProduction?: boolean }) => {
  const quote = useQuoteDialog({ siteKey: undefined, isProduction })
  return (
    <>
      {OPENERS.map(({ label, item }) => (
        <button key={label} type="button" onClick={() => quote.open(item)}>
          {label}
        </button>
      ))}
      <QuoteDialog quote={quote} />
    </>
  )
}

const showPage = (props: { isProduction?: boolean } = {}) => {
  renderWithQuery(<Page {...props} />)
  return userEvent.setup()
}

type User = ReturnType<typeof userEvent.setup>

const openFor = async (user: User, label: string) => {
  await user.click(screen.getByRole('button', { name: label }))
  return screen.findByRole('dialog', { name: 'Get a quote' })
}

const pickDate = async (user: User, field: string, day: RegExp) => {
  await user.click(screen.getByRole('button', { name: field }))
  const calendar = await screen.findByRole('dialog', { name: new RegExp(`^Choose the ${field.toLowerCase()}`) })
  await user.click(within(calendar).getByRole('button', { name: day }))
}

const fillDetails = async (user: User) => {
  await user.type(screen.getByRole('textbox', { name: 'Your name' }), 'Ayesha Khan')
  await user.type(screen.getByRole('textbox', { name: 'Phone' }), '300 1234567')
}

const fillHotel = async (user: User) => {
  await pickDate(user, 'Check-in', /November 20th, 2026/)
  await pickDate(user, 'Check-out', /November 22nd, 2026/)
  await fillDetails(user)
}

const send = (user: User) => user.click(screen.getByRole('button', { name: 'Send request' }))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-11-14T08:00:00Z'))
})
afterEach(() => {
  vi.useRealTimers()
})

describe('QuoteDialog opens for an item (spec M1-05 AC-6)', () => {
  it('shows the hotel summary with its price and moves focus to the first field', async () => {
    const user = showPage()
    const dialog = await openFor(user, 'Quote Apricot')

    expect(within(dialog).getByText('Tell us your dates and rooms. We reply with availability and the price.'))
    expect(within(dialog).getByText('Apricot Garden Hotel')).toBeInTheDocument()
    expect(within(dialog).getByText('Karimabad, 5 minutes from Baltit Fort')).toBeInTheDocument()
    expect(within(dialog).getByText('From PKR 12,000 per night')).toBeInTheDocument()
    expect(within(dialog).getByText('No payment now. We reply on WhatsApp or by phone.')).toBeInTheDocument()
    expect(within(dialog).getByRole('combobox', { name: 'Room type' })).toHaveFocus()
  })

  it('shows Price on request, and the vehicle summary line', async () => {
    const user = showPage()
    let dialog = await openFor(user, 'Quote Batakundi')
    expect(within(dialog).getByText('Price on request')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Close' }))

    dialog = await openFor(user, 'Quote Corolla')
    expect(within(dialog).getByText('Tell us your dates and group. We reply with availability and the price.'))
    expect(within(dialog).getByText('Car, up to 3 passengers')).toBeInTheDocument()
    expect(within(dialog).getByText('From PKR 9,000 per day')).toBeInTheDocument()
    expect(within(dialog).getByRole('spinbutton', { name: 'Vehicles' })).toHaveFocus()
  })

  it('closes with Close and with Escape, and returns focus to the button that opened it', async () => {
    const user = showPage()
    let dialog = await openFor(user, 'Quote Apricot')
    await user.click(within(dialog).getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Quote Apricot' })).toHaveFocus()

    dialog = await openFor(user, 'Quote Corolla')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Quote Corolla' })).toHaveFocus()
  })
})

describe('QuoteDialog form element (spec M1-05 AC-11, Maestro)', () => {
  // A control named like a form property (children, id, action) replaces that property on the form element, which
  // broke Maestro's page reader (form.children was the "Children" input). The fields must keep the form intact.
  it('names no control after a property of the form element', async () => {
    const user = showPage()
    await openFor(user, 'Quote Apricot')

    const form = screen.getByRole('form', { name: 'Get a quote' }) as HTMLFormElement
    // jsdom does not let a control replace a form property as Chrome does, so check the names instead. `name` is
    // read through the attribute (by Maestro too) and is the contact form's field as well, so it is allowed.
    const names = Array.from(form.elements, (element) => element.getAttribute('name') ?? '').filter(Boolean)
    expect(names.filter((name) => name !== 'name' && name in HTMLFormElement.prototype)).toEqual([])
  })
})

describe('QuoteDialog hotel fields (spec M1-05 AC-7)', () => {
  it('lists Let us choose first and chosen, then the room types', async () => {
    const user = showPage()
    const dialog = await openFor(user, 'Quote Apricot')

    const roomType = within(dialog).getByRole('combobox', { name: 'Room type' })
    expect(roomType).toHaveTextContent('Let us choose')
    await user.click(roomType)
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Let us choose',
      'Standard double (2 people)',
      'Family room (4 people)',
    ])
    expect(screen.getByRole('option', { name: 'Let us choose' })).toHaveAttribute('aria-checked', 'true')
    await user.keyboard('{Escape}')
    expect(within(dialog).getByRole('spinbutton', { name: 'Rooms' })).toHaveValue(1)
    expect(within(dialog).getByRole('spinbutton', { name: 'Adults' })).toHaveValue(2)
    expect(within(dialog).getByRole('spinbutton', { name: 'Children (under 12)' })).toHaveValue(0)
    expect(within(dialog).getByRole('button', { name: 'Check-in' })).toHaveTextContent('Choose a date')
  })

  it('hides the room type when the hotel has none, and starts on Rooms', async () => {
    const user = showPage()
    const dialog = await openFor(user, 'Quote Attabad')

    expect(within(dialog).queryByRole('combobox', { name: 'Room type' })).not.toBeInTheDocument()
    expect(within(dialog).getByRole('spinbutton', { name: 'Rooms' })).toHaveFocus()
  })

  it('checks the dates before sending and sends nothing', async () => {
    const onBody = vi.fn()
    server.use(quoteCreatedHandler(onBody))
    const user = showPage()
    await openFor(user, 'Quote Apricot')

    await pickDate(user, 'Check-in', /November 20th, 2026/)
    await pickDate(user, 'Check-out', /November 20th, 2026/)
    await fillDetails(user)
    await send(user)

    expect(await screen.findByText('Please check the marked fields.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Check-out' })).toHaveAccessibleDescription(
      'Check-out must be after check-in',
    )
    expect(screen.getByRole('button', { name: 'Check-out' })).toHaveFocus()
    expect(onBody).not.toHaveBeenCalled()
  })
})

describe('QuoteDialog vehicle fields (spec M1-05 AC-8)', () => {
  it('shows the vehicle fields with their defaults', async () => {
    const user = showPage()
    const dialog = await openFor(user, 'Quote Corolla')

    const pickup = within(dialog).getByRole('combobox', { name: 'Pickup city' })
    expect(pickup).toHaveTextContent('Islamabad')
    await user.click(pickup)
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Islamabad',
      'Rawalpindi',
      'Lahore',
      'Karachi',
      'Peshawar',
      'Faisalabad',
      'Multan',
      'Quetta',
      'Other city',
    ])
    await user.keyboard('{Escape}')
    expect(within(dialog).queryByRole('textbox', { name: 'Which city?' })).not.toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Start date' })).toHaveTextContent('Choose a date')
    expect(within(dialog).getByRole('spinbutton', { name: 'Days' })).toHaveValue(3)
  })

  it('rejects days outside 1 to 365 and a missing start date', async () => {
    const user = showPage()
    const dialog = await openFor(user, 'Quote Corolla')

    await user.clear(within(dialog).getByRole('spinbutton', { name: 'Days' }))
    await user.type(within(dialog).getByRole('spinbutton', { name: 'Days' }), '400')
    await fillDetails(user)
    await send(user)

    expect(await within(dialog).findByText('Enter 1 to 365 days')).toBeInTheDocument()
    expect(within(dialog).getByText('Choose a start date')).toBeInTheDocument()
  })

  it('asks "Which city?" for Other city and sends the typed city (spec M1-06 Decision Q5)', async () => {
    const bodies: QuoteRequest[] = []
    server.use(quoteCreatedHandler((body) => bodies.push(body)))
    const user = showPage()
    const dialog = await openFor(user, 'Quote Corolla')

    await user.click(within(dialog).getByRole('combobox', { name: 'Pickup city' }))
    await user.click(screen.getByRole('option', { name: 'Other city' }))
    await pickDate(user, 'Start date', /November 20th, 2026/)
    await fillDetails(user)
    await send(user)
    expect(await within(dialog).findByText('Enter your city')).toBeInTheDocument()

    await user.type(within(dialog).getByRole('textbox', { name: 'Which city?' }), 'Sukkur')
    await send(user)

    await screen.findByRole('heading', { name: 'Request sent' })
    expect(bodies[0]).toMatchObject({ requestType: 'transport', startCity: 'Sukkur' })
  })
})

describe('QuoteDialog sends the request (spec M1-05 AC-9)', () => {
  it('sends the hotel request once with a submission key', async () => {
    const bodies: QuoteRequest[] = []
    server.use(quoteCreatedHandler((body) => bodies.push(body)))
    const user = showPage()
    await openFor(user, 'Quote Apricot')

    await fillHotel(user)
    await send(user)

    await screen.findByRole('heading', { name: 'Request sent' })
    expect(bodies).toHaveLength(1)
    expect(bodies[0]).toMatchObject({
      requestType: 'hotel',
      destinationId: apricot.destination.id,
      hotels: [{ hotelId: apricot.id, rooms: 1 }],
      travelStartDate: '2026-11-20',
      travelEndDate: '2026-11-22',
      adults: 2,
      children: 0,
      name: 'Ayesha Khan',
      countryCode: '+92',
      phoneNumber: '300 1234567',
      preferredContact: 'whatsapp',
      website: '',
      submissionKey: expect.any(String),
    })
    expect(bodies[0]).not.toHaveProperty('email')
  })

  it('sends any chosen country, Germany as +49 (spec M3-09 AC-4)', async () => {
    const bodies: QuoteRequest[] = []
    server.use(quoteCreatedHandler((body) => bodies.push(body)))
    const user = showPage()
    await openFor(user, 'Quote Apricot')

    await pickDate(user, 'Check-in', /November 20th, 2026/)
    await pickDate(user, 'Check-out', /November 22nd, 2026/)
    await user.type(screen.getByRole('textbox', { name: 'Your name' }), 'Lena Fischer')
    await user.click(screen.getByRole('combobox', { name: 'Country code' }))
    await user.paste('+49')
    await user.click(screen.getByRole('option', { name: 'Germany +49' }))
    await user.type(screen.getByRole('textbox', { name: 'Phone' }), '1512 3456789')
    await send(user)

    await screen.findByRole('heading', { name: 'Request sent' })
    expect(bodies[0]).toMatchObject({ countryCode: '+49', phoneNumber: '1512 3456789' })
  })

  it('shows Sending… while the request is on its way', async () => {
    // The answer waits until Sending… was seen, so a slow test run cannot skip past it.
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    server.use(
      http.post(quoteRequestsUrl, async () => {
        await gate
        return HttpResponse.json({ data: { leadId: 'lead', requestType: 'hotel' } }, { status: 201 })
      }),
    )
    const user = showPage()
    await openFor(user, 'Quote Apricot')
    await fillHotel(user)
    await send(user)

    expect(await screen.findByRole('button', { name: 'Sending…' })).toHaveAttribute('aria-disabled', 'true')
    release()
    await screen.findByRole('heading', { name: 'Request sent' })
  })

  it('keeps Your details between items and resets the item fields and notes (Decision Q4)', async () => {
    const user = showPage()
    let dialog = await openFor(user, 'Quote Apricot')
    await fillDetails(user)
    await user.clear(within(dialog).getByRole('spinbutton', { name: 'Rooms' }))
    await user.type(within(dialog).getByRole('spinbutton', { name: 'Rooms' }), '3')
    await user.type(within(dialog).getByRole('textbox', { name: 'Notes (optional)' }), 'Late arrival')
    await user.click(within(dialog).getByRole('button', { name: 'Close' }))

    dialog = await openFor(user, 'Quote Attabad')

    expect(within(dialog).getByRole('textbox', { name: 'Your name' })).toHaveValue('Ayesha Khan')
    expect(within(dialog).getByRole('textbox', { name: 'Phone' })).toHaveValue('300 1234567')
    expect(within(dialog).getByRole('spinbutton', { name: 'Rooms' })).toHaveValue(1)
    expect(within(dialog).getByRole('textbox', { name: 'Notes (optional)' })).toHaveValue('')
  })

  it('makes a new submission key after Request sent, and keeps it for a retry', async () => {
    const keys: string[] = []
    let fail = true
    server.use(
      http.post(quoteRequestsUrl, async ({ request }) => {
        keys.push(((await request.json()) as QuoteRequest).submissionKey)
        if (fail) return HttpResponse.error()
        return HttpResponse.json({ data: { leadId: 'lead', requestType: 'hotel' } }, { status: 201 })
      }),
    )
    const user = showPage()
    let dialog = await openFor(user, 'Quote Apricot')
    await fillHotel(user)
    await send(user)
    await within(dialog).findByText('We could not send your request')
    fail = false
    await send(user)
    await screen.findByRole('heading', { name: 'Request sent' })
    await user.click(screen.getAllByRole('button', { name: 'Close' })[0]!)

    dialog = await openFor(user, 'Quote Apricot')
    await pickDate(user, 'Check-in', /November 25th, 2026/)
    await pickDate(user, 'Check-out', /November 27th, 2026/)
    await send(user)
    await screen.findByRole('heading', { name: 'Request sent' })

    expect(keys).toHaveLength(3)
    expect(keys[1]).toBe(keys[0])
    expect(keys[2]).not.toBe(keys[0])
  })

  it('sends nothing in a production build without the security check key', async () => {
    const onBody = vi.fn()
    server.use(quoteCreatedHandler(onBody))
    const user = showPage({ isProduction: true })
    const dialog = await openFor(user, 'Quote Apricot')

    expect(within(dialog).getByText(/The form is not available right now/)).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Send request' })).toBeDisabled()
    expect(onBody).not.toHaveBeenCalled()
  })
})

describe('QuoteDialog send outcomes (spec M1-05 AC-10)', () => {
  it('shows Request sent with WhatsApp and Close, focused on its heading', async () => {
    server.use(quoteCreatedHandler())
    const user = showPage()
    await openFor(user, 'Quote Apricot')
    await fillHotel(user)
    await send(user)

    const heading = await screen.findByRole('heading', { name: 'Request sent' })
    await waitFor(() => expect(heading).toHaveFocus())
    expect(screen.getByText('Thank you. We check availability and send your quote on WhatsApp or by phone.'))
    expect(screen.getByRole('link', { name: 'Chat with us now' })).toHaveAttribute('href', 'https://wa.me/923053554532')
    // The corner button and the footer button, as in the mockup.
    expect(screen.getAllByRole('button', { name: 'Close' })).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Send request' })).not.toBeInTheDocument()
  })

  it('shows We already have this request, and Change details goes back with every value', async () => {
    server.use(quoteDuplicateHandler)
    const user = showPage()
    await openFor(user, 'Quote Corolla')
    await pickDate(user, 'Start date', /November 20th, 2026/)
    await fillDetails(user)
    await send(user)

    await screen.findByRole('heading', { name: 'We already have this request' })
    expect(screen.getByText(/You have already asked about this vehicle for the same start date/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Message us on WhatsApp' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Change details' }))

    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveValue('Ayesha Khan')
    expect(screen.getByRole('button', { name: 'Start date' })).toHaveTextContent('November 20th, 2026')
    await waitFor(() => expect(screen.getByRole('spinbutton', { name: 'Vehicles' })).toHaveFocus())
  })

  it('names the hotel and the check-in date in the duplicate message', async () => {
    server.use(quoteDuplicateHandler)
    const user = showPage()
    await openFor(user, 'Quote Apricot')
    await fillHotel(user)
    await send(user)

    expect(
      await screen.findByText(/You have already asked about this hotel for the same check-in date/),
    ).toBeInTheDocument()
  })

  it('keeps the form and its values on 429 and explains it', async () => {
    server.use(quoteRateLimitedHandler)
    const user = showPage()
    const dialog = await openFor(user, 'Quote Apricot')
    await fillHotel(user)
    await send(user)

    expect(
      await within(dialog).findByText(
        'You have sent several requests in the last hour. Please try again later, or send your request on',
      ),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('textbox', { name: 'Your name' })).toHaveValue('Ayesha Khan')
    expect(within(dialog).getByRole('button', { name: 'Send request' })).toBeEnabled()
  })

  it('shows the API messages on their fields', async () => {
    server.use(
      quoteFieldErrorsHandler([
        { field: 'travelStartDate', message: 'Travel start date cannot be in the past' },
        { field: 'hotels.0.rooms', message: 'At least one room is required' },
      ]),
    )
    const user = showPage()
    await openFor(user, 'Quote Apricot')
    await fillHotel(user)
    await send(user)

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Check-in' })).toHaveAccessibleDescription(
        'Travel start date cannot be in the past',
      ),
    )
    expect(screen.getByRole('spinbutton', { name: 'Rooms' })).toHaveAccessibleDescription(
      'At least one room is required',
    )
  })

  it('shows the API messages on the room type and pickup city selects', async () => {
    server.use(quoteFieldErrorsHandler([{ field: 'startCity', message: 'Use at most 120 characters' }]))
    const user = showPage()
    await openFor(user, 'Quote Corolla')
    await pickDate(user, 'Start date', /November 20th, 2026/)
    await fillDetails(user)
    await send(user)

    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: 'Pickup city' })).toHaveAccessibleDescription(
        'We can start from any city in Pakistan. Use at most 120 characters',
      ),
    )
    expect(screen.getByRole('combobox', { name: 'Pickup city' })).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows the failure alert and keeps the values when the API cannot be reached', async () => {
    server.use(quoteNetworkErrorHandler)
    const user = showPage()
    const dialog = await openFor(user, 'Quote Apricot')
    await fillHotel(user)
    await send(user)

    expect(await within(dialog).findByText('We could not send your request')).toBeInTheDocument()
    expect(within(dialog).getByText('Your details are still here. Try again, or send them to us on WhatsApp.'))
    expect(within(dialog).getByRole('textbox', { name: 'Phone' })).toHaveValue('300 1234567')
  })
})
