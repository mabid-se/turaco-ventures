import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { createTripHandler, tripDestinationsHandler } from '@/test/handlers/admin-trips'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import NewTrip from './NewTrip'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

// The text editor is a large package: load it once, with room for a busy machine (as RichTextField's test does).
beforeAll(() => import('@/app/admin/_components/RichTextField/Editor'), 30_000)

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  server.use(tripDestinationsHandler().handler)
})
afterEach(() => toast.dismiss())

const details = () => within(screen.getByRole('region', { name: 'Details' }))

function showNewTrip() {
  const create = createTripHandler()
  server.use(create.handler)
  renderWithQuery(
    <>
      <NewTrip />
      <Toaster />
    </>,
  )
  return create
}

const REQUIRED = [
  "Enter the trip's title",
  'Pick at least one category',
  'Enter 1 to 30 days',
  'Enter the base price',
  'Add at least one departure city',
  'Pick at least one destination',
  'Enter the description',
]

describe('NewTrip, "Add trip" (spec M3-06 AC-3, AC-4)', () => {
  it('shows Details and Photos (spec M7-14 AC-1), as an unpublished scheduled trip, with every destination to pick', async () => {
    showNewTrip()

    expect(screen.getByRole('heading', { level: 1, name: 'Add trip' })).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Photos' })).getByLabelText('Choose photos')).toBeInTheDocument()
    expect(await screen.findByRole('textbox', { name: 'Description' })).toBeInTheDocument()
    expect(details().getByRole('radio', { name: 'Scheduled' })).toBeChecked()
    expect(details().getByRole('switch', { name: 'Published' })).not.toBeChecked()
    expect(details().getByRole('switch', { name: 'Featured' })).not.toBeChecked()
    expect(details().getByRole('switch', { name: 'Show price publicly' })).not.toBeChecked()
    for (const category of ['Students', 'Families', 'Corporate teams', 'Visitors from abroad']) {
      expect(details().getByRole('checkbox', { name: category })).not.toBeChecked()
    }
    expect(details().queryByRole('checkbox', { name: 'Custom trip' })).not.toBeInTheDocument()
    expect(await details().findByRole('checkbox', { name: 'Kumrat Valley (draft)' })).toBeInTheDocument()
    expect(details().getByRole('checkbox', { name: 'Hunza Valley' })).toBeInTheDocument()
  })

  it('shows every missing field and sends nothing', async () => {
    const create = showNewTrip()

    await userEvent.click(screen.getByRole('button', { name: 'Add trip' }))

    for (const message of REQUIRED) expect(await details().findByText(message)).toBeInTheDocument()
    expect(create.requests).toHaveLength(0)
  })

  // The description is typed in the browser's text editor, which jsdom cannot drive (an empty editor takes no keys);
  // use-trip-form.test sends a whole trip, and Maestro `ad07_trips` adds one in a browser.
  it('keeps the picked fields and only asks for the description', async () => {
    const create = showNewTrip()

    await userEvent.type(details().getByRole('textbox', { name: 'Title' }), 'Hunza and Attabad Lake')
    await userEvent.click(details().getByRole('checkbox', { name: 'Families' }))
    await userEvent.click(details().getByRole('radio', { name: 'Both' }))
    await userEvent.click(await details().findByRole('checkbox', { name: 'Hunza Valley' }))
    await userEvent.type(details().getByRole('spinbutton', { name: 'Duration in days' }), '5')
    await userEvent.type(details().getByRole('textbox', { name: 'Base price per person' }), '38,000')
    await userEvent.click(details().getByRole('button', { name: 'Add a city' }))
    await userEvent.type(details().getByRole('textbox', { name: 'Departure cities 1' }), 'Islamabad')
    await userEvent.click(screen.getByRole('button', { name: 'Add trip' }))

    expect(await details().findByText('Enter the description')).toBeInTheDocument()
    for (const message of REQUIRED.slice(0, -1)) expect(details().queryByText(message)).not.toBeInTheDocument()
    expect(details().getByRole('checkbox', { name: 'Families' })).toBeChecked()
    expect(details().getByRole('radio', { name: 'Both' })).toBeChecked()
    expect(create.requests).toHaveLength(0)
  })
})
