import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { axeViolations } from '@/test/axe'
import {
  addGoogleContactHandler,
  googleContactHandler,
  notAddedCard,
  offCard,
  savedCard,
  updateGoogleContactHandler,
} from '@/test/handlers/google-contact'
import { leadDetail } from '@/test/handlers/lead-detail'
import { apiFailure } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import GoogleContact from './GoogleContact'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => void toast.dismiss())

const SLOW = 'Google Contacts is not answering. The lead is saved; try again later'
const differences = [
  { field: 'name' as const, leadValue: 'Hamza Iqbal', googleValue: 'Hamza I.' },
  { field: 'email' as const, leadValue: 'hamza.iqbal@example.com', googleValue: null },
]

type Answer = (request: Request) => Response | Promise<Response>
type Show = { card?: object; get?: Answer; add?: Answer; update?: Answer }

function show({ card = notAddedCard, get, add, update }: Show = {}) {
  const calls = {
    get: googleContactHandler(get ?? (() => HttpResponse.json(card))),
    add: addGoogleContactHandler(add),
    update: updateGoogleContactHandler(update),
  }
  server.use(calls.get.handler, calls.add.handler, calls.update.handler)
  const view = renderWithQuery(
    <>
      <GoogleContact lead={leadDetail()} />
      <Toaster />
    </>,
  )
  return { ...calls, ...view }
}

const region = () => screen.findByRole('region', { name: 'Google Contacts' })
const addButton = () => screen.findByRole('button', { name: 'Add to Google Contacts' })

describe('GoogleContact, not added yet (spec M9-03 AC-1, AC-2)', () => {
  it('says so and offers to add the person', async () => {
    show()

    expect(await addButton()).toBeEnabled()
    expect(within(await region()).getByText('Not in Google Contacts yet')).toBeInTheDocument()
  })

  it('adds once, locked while it works, then shows the contact', async () => {
    const { held, release } = holdAnswer()
    const { add } = show({
      add: async () => {
        await held
        return HttpResponse.json({ ...savedCard(), added: true })
      },
    })

    await userEvent.click(await addButton())
    expect(screen.getByRole('button', { name: 'Adding…' })).toBeDisabled()
    release()

    expect(await screen.findByText('Added to Google Contacts')).toBeInTheDocument()
    expect(within(await region()).getByText('In Google Contacts')).toBeInTheDocument()
    expect(add.requests).toHaveLength(1)
  })

  it('says when the person was already there', async () => {
    show({ add: () => HttpResponse.json({ ...savedCard(), added: false }) })

    await userEvent.click(await addButton())

    expect(await screen.findByText('Already in Google Contacts')).toBeInTheDocument()
  })

  it("keeps the button and shows the API's message when Google fails", async () => {
    show({ add: () => apiFailure(503, SLOW) })

    await userEvent.click(await addButton())

    expect(await screen.findByRole('alert')).toHaveTextContent(SLOW)
    expect(await addButton()).toBeEnabled()
  })
})

describe('GoogleContact, the saved contact (spec M9-03 AC-3, AC-4, AC-5)', () => {
  it('shows the name, phones and emails as Google has them, with nothing to update', async () => {
    const { container } = show({
      card: savedCard({
        contact: { name: 'Hamza I.', phones: ['0301 4567890', '042 111'], emails: ['h@example.com'] },
      }),
    })

    const card = within(await region())
    expect(await card.findByText('In Google Contacts')).toBeInTheDocument()
    for (const text of ['Hamza I.', '0301 4567890', '042 111', 'h@example.com'])
      expect(card.getByText(text)).toBeInTheDocument()
    expect(card.queryByRole('button', { name: 'Update contact' })).not.toBeInTheDocument()
    expect(await axeViolations(container)).toEqual([])
  })

  it('shows both values of each difference, and what Update contact does', async () => {
    show({ card: savedCard({ differences }) })

    const list = within(await screen.findByRole('list', { name: 'Differences' }))
    expect(list.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'NameThis leadHamza IqbalGoogleHamza I.',
      'EmailThis leadhamza.iqbal@example.comGoogleNone',
    ])
    expect(screen.getByRole('button', { name: 'Update contact' })).toHaveAccessibleDescription(
      'The name is replaced. A new phone or email is added beside the old ones.',
    )
  })
})

describe('GoogleContact, Update contact (spec M9-03 AC-6)', () => {
  const pressUpdate = async () => userEvent.click(await screen.findByRole('button', { name: 'Update contact' }))

  it('updates once, locked while it works, then shows the new details', async () => {
    const { held, release } = holdAnswer()
    const calls = show({
      card: savedCard({ differences }),
      update: async () => {
        await held
        return HttpResponse.json(savedCard())
      },
    })

    await pressUpdate()
    expect(screen.getByRole('button', { name: 'Updating…' })).toBeDisabled()
    release()

    expect(await screen.findByText('Google contact updated')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Differences' })).not.toBeInTheDocument()
    expect(calls.update.requests).toHaveLength(1)
  })

  it('goes back to Add when the contact is no longer in Google', async () => {
    const gone = 'This contact is no longer in Google. Add it again'
    show({ card: savedCard({ differences }), update: () => apiFailure(409, gone) })

    await pressUpdate()

    expect(await screen.findByRole('alert')).toHaveTextContent(gone)
    expect(await addButton()).toBeEnabled()
  })

  it('keeps the card when Google fails', async () => {
    show({ card: savedCard({ differences }), update: () => apiFailure(503, SLOW) })

    await pressUpdate()

    expect(await screen.findByRole('alert')).toHaveTextContent(SLOW)
    expect(screen.getByRole('button', { name: 'Update contact' })).toBeEnabled()
  })
})

describe('GoogleContact, the link (spec M9-03 AC-8)', () => {
  it('opens Google in a new tab when the API sends the address', async () => {
    show({ card: savedCard({ openUrl: 'https://contacts.google.com/person/c123' }) })

    const link = await screen.findByRole('link', { name: 'Open in Google Contacts (opens in a new tab)' })
    expect(link).toHaveAttribute('href', 'https://contacts.google.com/person/c123')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('shows no link without one', async () => {
    show({ card: savedCard() })

    await screen.findByText('In Google Contacts')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})

describe('GoogleContact, off, loading and failed (spec M9-03 AC-9)', () => {
  it('shows nothing when Google Contacts is not set up', async () => {
    show({ card: offCard })

    expect(screen.getByRole('status', { name: 'Loading the Google contact' })).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Google Contacts' })).not.toBeInTheDocument())
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it("shows the API's message and Try again when the card does not load", async () => {
    let failing = true
    show({ get: () => (failing ? apiFailure(503, SLOW) : HttpResponse.json(savedCard())) })

    expect(await screen.findByRole('alert')).toHaveTextContent(SLOW)
    failing = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('In Google Contacts')).toBeInTheDocument()
  })
})
