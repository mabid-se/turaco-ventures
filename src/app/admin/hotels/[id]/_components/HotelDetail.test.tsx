import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import {
  archiveHotelHandler,
  hotelDestinationsHandler,
  hotelDetailHandler,
  hotelVendorsHandler,
  KARIM_HOTEL,
  updateHotelHandler,
} from '@/test/handlers/admin-hotels'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import HotelDetail from './HotelDetail'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

const push = vi.fn()
beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push } as unknown as ReturnType<typeof useRouter>)
  server.use(hotelDestinationsHandler().handler, hotelVendorsHandler().handler)
})
afterEach(() => toast.dismiss())

function showHotel({ canEdit = true, answer }: { canEdit?: boolean; answer?: () => Response } = {}) {
  server.use(hotelDetailHandler(answer).handler)
  renderWithQuery(
    <>
      <HotelDetail id={KARIM_HOTEL.id} canEdit={canEdit} showCost />
      <Toaster />
    </>,
  )
}

const section = (name: string) => screen.getByRole('region', { name })

describe('HotelDetail, the page (spec M3-04 AC-10)', () => {
  it('shows the header, At a glance and the ready checks', async () => {
    showHotel()

    expect(await screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })).toBeInTheDocument()
    expect(screen.getByText('Skardu · 3 stars · vendor TVN-001 · Changed November 28th, 2026')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View on website' })).toHaveAttribute('href', '/hotels')
    const glance = within(screen.getByRole('complementary', { name: 'At a glance' }))
    expect(glance.getByText('From PKR 9,500 a night')).toBeInTheDocument()
    expect(glance.getByText('Karim Hotel Skardu · TVN-001')).toBeInTheDocument()
    expect(glance.getByText('3 room types · 3 rates · 2 photos')).toBeInTheDocument()
    expect(glance.getByText('November 28th, 2026')).toBeInTheDocument()
    const checks = within(glance.getByRole('list', { name: 'Ready for the website' })).getAllByRole('listitem')
    expect(checks.map((check) => check.textContent)).toEqual([
      'Address and destination: done',
      'A cover photo: done',
      'Every room type has a rate (Standard twin has none): not yet',
    ])
  })

  it('shows the Details, Photos and Room types and rates sections with their summaries', async () => {
    showHotel()

    await screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })
    const details = within(section('Details'))
    expect(details.getByText('Skardu · 3 stars · vendor TVN-001 · Published')).toBeInTheDocument()
    expect(details.getByText('Main Bazaar, near Yadgar Chowk, Skardu')).toBeInTheDocument()
    expect(details.getByText('Hot water all day')).toBeInTheDocument()
    expect(within(section('Photos')).getByText('In winter')).toBeInTheDocument()
    expect(
      within(section('Room types and rates')).getByText('3 room types · 3 rates · from PKR 9,500 a night'),
    ).toBeInTheDocument()
  })

  it('opens the photo editor from "Edit photos" (AC-5)', async () => {
    showHotel()

    await userEvent.click(
      await within(await screen.findByRole('region', { name: 'Photos' })).findByRole('button', { name: 'Edit photos' }),
    )

    expect(await screen.findByRole('dialog', { name: 'Edit photos' })).toBeInTheDocument()
  })
})

describe('HotelDetail, who added it (spec M3-10 AC-7)', () => {
  it('shows who added it under the title', async () => {
    showHotel()
    expect(await screen.findByText('Added by Hina Raza')).toBeInTheDocument()
  })
})

describe('HotelDetail, Details (spec M3-04 AC-4)', () => {
  it('shows the saved values, saves only the changed fields and toasts', async () => {
    const update = updateHotelHandler()
    server.use(update.handler)
    showHotel()

    await userEvent.click(
      await within(await screen.findByRole('region', { name: 'Details' })).findByRole('button', {
        name: 'Edit details',
      }),
    )
    const dialog = await screen.findByRole('dialog', { name: 'Edit details' })
    expect(within(dialog).getByText('No changes yet')).toBeInTheDocument()
    expect(within(dialog).getByRole('radio', { name: '3 stars' })).toBeChecked()
    expect(await within(dialog).findByRole('combobox', { name: 'Vendor (optional)' })).toHaveTextContent(
      'Karim Hotel Skardu · TVN-001',
    )
    await userEvent.click(within(dialog).getByRole('switch', { name: 'Show price publicly' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Details saved')).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({ isPricePublic: false })
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit details' })).not.toBeInTheDocument())
  })

  it('keeps the dialog open with the API message when the save fails', async () => {
    server.use(updateHotelHandler(() => apiError(400, 'Pick a vendor with the Hotel type')).handler)
    showHotel()

    await userEvent.click(
      await within(await screen.findByRole('region', { name: 'Details' })).findByRole('button', {
        name: 'Edit details',
      }),
    )
    const dialog = await screen.findByRole('dialog', { name: 'Edit details' })
    await userEvent.click(within(dialog).getByRole('switch', { name: 'Published' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(await within(dialog).findByText('Pick a vendor with the Hotel type')).toBeInTheDocument()
  })
})

describe('HotelDetail, roles and states (spec M3-04 AC-11)', () => {
  it('archives from the page, toasts and goes back to the list', async () => {
    const archive = archiveHotelHandler()
    server.use(archive.handler)
    showHotel()

    await userEvent.click(await screen.findByRole('button', { name: 'Archive hotel' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Archive Karim Hotel Skardu?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Hotel archived')).toBeInTheDocument()
    expect(push).toHaveBeenCalledWith('/admin/hotels')
  })

  it('shows "Read only" and no edit, add or archive buttons for read-only roles', async () => {
    showHotel({ canEdit: false })

    await screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })
    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Edit|Archive|^Add|Actions for/ })).not.toBeInTheDocument()
  })

  it('shows "Hotel not found" for an unknown id', async () => {
    showHotel({ answer: () => apiError(404, 'Hotel not found') })

    expect(await screen.findByText('Hotel not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to hotels' })).toHaveAttribute('href', '/admin/hotels')
  })

  it('shows the load error with "Try again"', async () => {
    showHotel({ answer: () => HttpResponse.json({ message: 'Down' }, { status: 500 }) })

    expect(await screen.findByText('We could not load this hotel')).toBeInTheDocument()
  })
})
