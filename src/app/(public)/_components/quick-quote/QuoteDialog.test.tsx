import { hotels, vehicles } from '@/test/handlers/listings'
import { naranListTrip, quoteOptions, quoteTripHandler } from '@/test/handlers/quote'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { QuickQuoteOpening } from '@/lib/quick-quote'
import QuoteDialog from './QuoteDialog'
import QuoteLink from './QuoteLink'

const apricot = hotels[0]!
const corolla = vehicles[0]!

const show = (opening: QuickQuoteOpening) => {
  renderWithQuery(
    <QuoteDialog options={quoteOptions} isProduction={false}>
      <QuoteLink opening={opening}>Request a quote</QuoteLink>
    </QuoteDialog>,
  )
  return userEvent.setup()
}

const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('link', { name: 'Request a quote' }))
  const dialog = await screen.findByRole('dialog', { name: 'Request a quote' })
  // The form's code loads when the dialog opens (spec M7-02 AC-6), so it appears a moment later.
  await within(dialog).findByRole('button', { name: 'Cancel' }, { timeout: 5000 })
  return dialog
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-10-20T08:00:00Z'))
  server.use(quoteTripHandler)
})
afterEach(() => vi.useRealTimers())

describe('QuoteDialog (spec M4-07 AC-8)', () => {
  it('stays a link to the page, for a new tab or no script', () => {
    show({ need: 'trip', trip: naranListTrip.slug, departure: '2026-10-29' })
    expect(screen.getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      `/request-quote?need=trip&trip=${naranListTrip.slug}&departure=2026-10-29`,
    )
  })

  it('opens empty from a button with no item', async () => {
    const user = show({})
    const dialog = await openDialog(user)
    expect(dialog).toHaveAccessibleDescription('Four short steps, no account.')
    expect(within(dialog).getByRole('combobox', { name: 'Which trip' })).toHaveTextContent('Choose a trip')
  })

  it('is a card with a gap around it on phones (spec M9-06 AC-2)', async () => {
    const dialog = await openDialog(show({}))
    expect(dialog).toHaveClass('inset-x-4', 'bottom-4', 'rounded-2xl', 'max-h-viewport-lg')
    expect(dialog).not.toHaveClass('rounded-b-none')
  })

  it('opens from a trip page with the trip and its departure chosen', async () => {
    const user = show({ need: 'trip', trip: naranListTrip.slug, departure: '2026-10-29' })
    const dialog = await openDialog(user)
    expect(dialog).toHaveAccessibleDescription(`${naranListTrip.title}. Four short steps, no account.`)
    expect(within(dialog).getByRole('combobox', { name: 'Which trip' })).toHaveTextContent(naranListTrip.title)
    await user.click(within(dialog).getByRole('button', { name: 'Next' }))
    await waitFor(() =>
      expect(within(dialog).getByRole('combobox', { name: /^Departure/ })).toHaveTextContent('October 29th, 2026'),
    )
  })

  it('opens from a hotel or vehicle card with that item chosen', async () => {
    const user = show({ need: 'hotel', hotel: apricot.id })
    const dialog = await openDialog(user)
    expect(within(dialog).getByRole('radio', { name: /A hotel/ })).toBeChecked()
    expect(within(dialog).getByRole('combobox', { name: 'Which hotel' })).toHaveTextContent(apricot.name)
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('starts a new fill each time it opens', async () => {
    const user = show({ need: 'transport', vehicle: corolla.id })
    let dialog = await openDialog(user)
    await user.click(within(dialog).getByRole('combobox', { name: 'Which vehicle' }))
    await user.click(screen.getByRole('option', { name: 'Not sure, suggest one' }))
    await user.click(within(dialog).getByRole('button', { name: 'Close' }))
    dialog = await openDialog(user)
    expect(within(dialog).getByRole('combobox', { name: 'Which vehicle' })).toHaveTextContent(corolla.name)
  })
})
