import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import {
  archiveDestinationHandler,
  destinationDetailHandler,
  NARAN,
  updateDestinationHandler,
} from '@/test/handlers/admin-destinations'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import DestinationDetail from './DestinationDetail'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

const push = vi.fn()
beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => toast.dismiss())

function showDestination({ canEdit = true, answer }: { canEdit?: boolean; answer?: () => Response } = {}) {
  server.use(destinationDetailHandler(answer).handler)
  renderWithQuery(
    <>
      <DestinationDetail id={NARAN.id} canEdit={canEdit} />
      <Toaster />
    </>,
  )
}

const section = (name: string) => screen.getByRole('region', { name })

// The text editor is a large package. Loading it once here, with room for a busy machine, keeps that first load out
// of each test's 5 second limit.
beforeAll(() => import('@/app/admin/_components/RichTextField/Editor'), 30_000)

describe('DestinationDetail, the page (spec M3-03 AC-11)', () => {
  it('shows the header with "View on website", At a glance and the ready checks', async () => {
    showDestination()

    expect(await screen.findByRole('heading', { level: 1, name: 'Naran & Kaghan' })).toBeInTheDocument()
    expect(screen.getByText('Khyber Pakhtunkhwa · Changed November 28th, 2026')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View on website' })).toHaveAttribute('href', '/destinations/naran-kaghan')
    const glance = within(screen.getByRole('complementary', { name: 'At a glance' }))
    expect(glance.getByText('/destinations/naran-kaghan')).toBeInTheDocument()
    expect(glance.getByText('May–Sep')).toBeInTheDocument()
    expect(glance.getByText('2 photos · 2 attractions · 2 tips')).toBeInTheDocument()
    expect(glance.getByText('34.9086, 73.6508')).toBeInTheDocument()
    const checks = within(glance.getByRole('list', { name: 'Ready for the website' })).getAllByRole('listitem')
    expect(checks.map((check) => check.textContent)).toEqual([
      'Summary and description: done',
      'Best season set: done',
      'A cover photo: done',
      'Captions on every photo (1 of 2): not yet',
    ])
  })

  it('shows the Details, Photos and Attractions sections with their summaries', async () => {
    showDestination()

    await screen.findByRole('heading', { level: 1, name: 'Naran & Kaghan' })
    expect(within(section('Details')).getByText('Khyber Pakhtunkhwa · Published · best May–Sep')).toBeInTheDocument()
    expect(within(section('Photos')).getByText('Saif-ul-Malook Lake')).toBeInTheDocument()
    expect(within(section('Photos')).getByText('Cover')).toBeInTheDocument()
    expect(within(section('Attractions')).getByText('Babusar Top')).toBeInTheDocument()
  })

  it('opens the photo editor from "Edit photos" (AC-9)', async () => {
    showDestination()

    await userEvent.click(
      await within(await screen.findByRole('region', { name: 'Photos' })).findByRole('button', { name: 'Edit photos' }),
    )

    expect(await screen.findByRole('dialog', { name: 'Edit photos' })).toBeInTheDocument()
  })
})

describe('DestinationDetail, who added it (spec M3-10 AC-7)', () => {
  it('shows who added it under the title', async () => {
    showDestination()
    expect(await screen.findByText('Added by Hina Raza')).toBeInTheDocument()
  })

  it('says no one is known for an item added before this was recorded', async () => {
    showDestination({ answer: () => HttpResponse.json({ ...NARAN, createdBy: null }) })
    expect(await screen.findByText('Added by: unknown')).toBeInTheDocument()
  })
})

describe('DestinationDetail, Details (spec M3-03 AC-5)', () => {
  it('saves only the changed fields and toasts', async () => {
    const update = updateDestinationHandler()
    server.use(update.handler)
    showDestination()

    await userEvent.click(
      await within(await screen.findByRole('region', { name: 'Details' })).findByRole('button', {
        name: 'Edit details',
      }),
    )
    const dialog = await screen.findByRole('dialog', { name: 'Edit details' })
    expect(within(dialog).getByText('No changes yet')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('switch', { name: 'Featured' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Details saved')).toBeInTheDocument()
    expect(screen.getByText('The website shows the change within a minute.')).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({ isFeatured: false })
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit details' })).not.toBeInTheDocument())
  })

  it('shows "web address taken" on the field for a 409', async () => {
    server.use(updateDestinationHandler(() => apiError(409, 'Slug already exists')).handler)
    showDestination()

    await userEvent.click(
      await within(await screen.findByRole('region', { name: 'Details' })).findByRole('button', {
        name: 'Edit details',
      }),
    )
    const dialog = await screen.findByRole('dialog', { name: 'Edit details' })
    const slug = within(dialog).getByRole('textbox', { name: 'Web address (optional)' })
    await userEvent.clear(slug)
    await userEvent.type(slug, 'hunza-valley')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(
      await within(dialog).findByText('This web address is already used by another destination'),
    ).toBeInTheDocument()
  })
})

describe('DestinationDetail, roles and states (spec M3-03 AC-12)', () => {
  it('archives from the page, toasts and goes back to the list', async () => {
    const archive = archiveDestinationHandler()
    server.use(archive.handler)
    showDestination()

    await userEvent.click(await screen.findByRole('button', { name: 'Archive destination' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Archive Naran & Kaghan?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Destination archived')).toBeInTheDocument()
    expect(push).toHaveBeenCalledWith('/admin/destinations')
  })

  it('shows "Read only" and no edit or archive buttons for read-only roles', async () => {
    showDestination({ canEdit: false })

    await screen.findByRole('heading', { level: 1, name: 'Naran & Kaghan' })
    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Edit|Archive destination/ })).not.toBeInTheDocument()
  })

  it('shows "Destination not found" for an unknown id', async () => {
    showDestination({ answer: () => apiError(404, 'Destination not found') })

    expect(await screen.findByText('Destination not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to destinations' })).toHaveAttribute('href', '/admin/destinations')
  })

  it('shows the load error with "Try again"', async () => {
    showDestination({ answer: () => HttpResponse.json({ message: 'Down' }, { status: 500 }) })

    expect(await screen.findByText('We could not load this destination')).toBeInTheDocument()
  })
})
