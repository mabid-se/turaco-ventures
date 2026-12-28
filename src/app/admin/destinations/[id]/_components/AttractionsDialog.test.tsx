import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { destinationDetailHandler, NARAN, saveAttractionsHandler } from '@/test/handlers/admin-destinations'
import { server } from '@/test/msw/server'
import { rememberSave } from '@/test/remember-save'
import { renderWithQuery } from '@/test/render'

import DestinationDetail from './DestinationDetail'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => toast.dismiss())

async function openAttractions() {
  server.use(destinationDetailHandler().handler)
  renderWithQuery(
    <>
      <DestinationDetail id={NARAN.id} canEdit />
      <Toaster />
    </>,
  )
  const section = await screen.findByRole('region', { name: 'Attractions' })
  await userEvent.click(within(section).getByRole('button', { name: 'Edit attractions' }))
  return screen.findByRole('dialog', { name: 'Edit attractions' })
}

/** The rows' names, read from their "Edit …" buttons. */
const rowNames = (dialog: HTMLElement) =>
  within(within(dialog).getByRole('list', { name: 'Attractions' }))
    .getAllByRole('button', { name: /^Edit / })
    .map((button) => button.getAttribute('aria-label')?.replace('Edit ', ''))

describe('AttractionsDialog, "Edit attractions" (spec M3-03 AC-10)', () => {
  it('adds a row in its own dialog, with the mockup messages first', async () => {
    const dialog = await openAttractions()

    expect(within(dialog).getByText('2 of 30')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add attraction' }))
    const row = await screen.findByRole('dialog', { name: 'Attraction' })
    await userEvent.click(within(row).getByRole('button', { name: 'Done' }))
    expect(await within(row).findByText("Enter the attraction's name")).toBeInTheDocument()
    expect(within(row).getByText('Enter a short description')).toBeInTheDocument()

    await userEvent.type(within(row).getByRole('textbox', { name: 'Name' }), 'Lulusar Lake')
    await userEvent.type(within(row).getByRole('textbox', { name: 'Description' }), 'The source of the Kunhar.')
    await userEvent.click(within(row).getByRole('button', { name: 'Done' }))

    await waitFor(() => expect(rowNames(dialog)).toEqual(['Saif-ul-Malook Lake', 'Babusar Top', 'Lulusar Lake']))
    expect(within(dialog).getByText('3 of 30')).toBeInTheDocument()
  })

  it('moves and removes rows, then saves the whole list once and toasts', async () => {
    const save = saveAttractionsHandler()
    const dialog = await openAttractions()
    rememberSave<{ data: typeof NARAN.attractions }>(save, ({ data }) =>
      destinationDetailHandler(() => HttpResponse.json({ ...NARAN, attractions: data })),
    )

    expect(within(dialog).getByRole('button', { name: 'Save attractions' })).toBeDisabled()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Move Babusar Top up' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remove Saif-ul-Malook Lake' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save attractions' }))

    expect(await screen.findByText('Attractions saved')).toBeInTheDocument()
    expect(save.requests).toHaveLength(1)
    expect(await save.requests[0]!.json()).toEqual({
      attractions: [{ id: NARAN.attractions[1]!.id, name: 'Babusar Top', description: 'The pass at 4,173 m.' }],
    })
    await waitFor(() =>
      expect(
        within(screen.getByRole('region', { name: 'Attractions' })).queryByText('Saif-ul-Malook Lake'),
      ).not.toBeInTheDocument(),
    )
  })

  it('edits a row in place', async () => {
    const dialog = await openAttractions()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Edit Babusar Top' }))
    const row = await screen.findByRole('dialog', { name: 'Attraction' })
    const name = within(row).getByRole('textbox', { name: 'Name' })
    await userEvent.clear(name)
    await userEvent.type(name, 'Babusar Pass')
    await userEvent.click(within(row).getByRole('button', { name: 'Done' }))

    await waitFor(() => expect(rowNames(dialog)).toEqual(['Saif-ul-Malook Lake', 'Babusar Pass']))
  })
})
