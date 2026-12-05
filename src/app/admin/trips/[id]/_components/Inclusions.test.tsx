import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { tripDetailKey } from '@/hooks/use-admin-trips'
import type { TripDetail } from '@/lib/trips-admin'
import { saveInclusionsHandler } from '@/test/handlers/admin-trip-content'
import { NARAN_TRIP } from '@/test/handlers/admin-trips'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import Inclusions from './Inclusions'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }))
afterEach(() => toast.dismiss())

function showInclusions(trip: TripDetail = NARAN_TRIP, canEdit = true) {
  const view = renderWithQuery(
    <>
      <Inclusions trip={trip} canEdit={canEdit} />
      <Toaster />
    </>,
  )
  view.client.setQueryData(tripDetailKey(trip.id), trip)
  return view
}

const card = () => within(screen.getByRole('region', { name: 'Included and not included' }))

async function openEditor() {
  await userEvent.click(card().getByRole('button', { name: 'Edit included and not included' }))
  return screen.findByRole('dialog', { name: 'Edit included and not included' })
}

describe('Inclusions, the read view (spec M3-07 AC-6, AC-11)', () => {
  it('lists what is included and what is not', () => {
    showInclusions()

    const included = within(card().getByRole('list', { name: 'Included' })).getAllByRole('listitem')
    expect(included).toHaveLength(5)
    expect(included[0]).toHaveTextContent('Transport from Islamabad in a Coaster or Hiace')
    expect(within(card().getByRole('list', { name: 'Not included' })).getAllByRole('listitem')).toHaveLength(4)
  })

  it('says nothing is added yet, and shows no Edit for read-only roles', () => {
    showInclusions({ ...NARAN_TRIP, inclusions: [] }, false)

    expect(card().getByText('Nothing added yet. Add what the price covers, and what it does not.')).toBeInTheDocument()
    expect(card().queryByRole('button', { name: /^Edit/ })).not.toBeInTheDocument()
  })
})

describe('Inclusions, the dialog (spec M3-07 AC-6)', () => {
  it('adds, moves and removes lines, and saves both lists once', async () => {
    const save = saveInclusionsHandler()
    server.use(save.handler)
    const { client } = showInclusions()

    const dialog = await openEditor()
    const included = within(dialog).getByRole('group', { name: 'Included' })
    const excluded = within(dialog).getByRole('group', { name: 'Not included' })
    expect(within(included).getByText('9 of 40')).toBeInTheDocument()
    await userEvent.click(within(included).getByRole('button', { name: 'Remove line 5' }))
    await userEvent.click(within(included).getByRole('button', { name: 'Move line 3 up' }))
    await userEvent.click(within(excluded).getByRole('button', { name: 'Add a line' }))
    await userEvent.type(within(excluded).getByRole('textbox', { name: 'Not included 5' }), 'Tips')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save inclusions' }))

    expect(await screen.findByText('Inclusions saved')).toBeInTheDocument()
    expect(save.requests).toHaveLength(1)
    const body = (await save.requests[0]!.json()) as { inclusions: { kind: string; text: string }[] }
    expect(body.inclusions.slice(0, 3)).toEqual([
      { kind: 'included', text: 'Transport from Islamabad in a Coaster or Hiace' },
      { kind: 'included', text: 'Breakfast and dinner' },
      { kind: 'included', text: '2 nights in a Naran hotel, shared rooms' },
    ])
    expect(body.inclusions).toHaveLength(9)
    expect(body.inclusions[8]).toEqual({ kind: 'excluded', text: 'Tips' })
    await waitFor(() =>
      expect(client.getQueryData<TripDetail>(tripDetailKey(NARAN_TRIP.id))?.inclusions).toHaveLength(9),
    )
  })

  it('warns about a line given twice and keeps Save off', async () => {
    showInclusions()

    const dialog = await openEditor()
    const included = within(dialog).getByRole('group', { name: 'Included' })
    await userEvent.click(within(included).getByRole('button', { name: 'Add a line' }))
    await userEvent.type(within(included).getByRole('textbox', { name: 'Included 6' }), 'breakfast and dinner')

    expect(
      within(dialog).getByText('“breakfast and dinner” is already in Included. Remove one of them, then save.'),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Save inclusions' })).toBeDisabled()
  })

  it('stops adding at 40 lines in all', async () => {
    const many = Array.from({ length: 40 }, (_, index) => ({
      id: `l${index}`,
      kind: index < 30 ? ('included' as const) : ('excluded' as const),
      text: `Line ${index}`,
      sortOrder: index,
    }))
    showInclusions({ ...NARAN_TRIP, inclusions: many })

    const dialog = await openEditor()
    for (const name of ['Included', 'Not included']) {
      expect(
        within(within(dialog).getByRole('group', { name })).getByRole('button', { name: 'Add a line' }),
      ).toBeDisabled()
    }
  })

  it('keeps the dialog open with the API message when the save fails', async () => {
    server.use(saveInclusionsHandler(() => apiError(400, 'List each line once')).handler)
    showInclusions()

    const dialog = await openEditor()
    await userEvent.click(
      within(within(dialog).getByRole('group', { name: 'Included' })).getByRole('button', { name: 'Remove line 1' }),
    )
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save inclusions' }))

    expect(await within(dialog).findByText('List each line once')).toBeInTheDocument()
  })
})
