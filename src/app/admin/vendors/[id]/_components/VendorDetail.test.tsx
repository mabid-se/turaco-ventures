import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { apiError } from '@/test/handlers/staff-invites'
import { archiveVendorHandler, KARIM, updateVendorHandler, vendorDetailHandler } from '@/test/handlers/vendors'
import { server } from '@/test/msw/server'
import { rememberSave } from '@/test/remember-save'
import { holdAnswer, renderWithQuery } from '@/test/render'

import VendorDetail from './VendorDetail'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const push = vi.fn()

beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push } as unknown as ReturnType<typeof useRouter>)
})

type Answer = Parameters<typeof vendorDetailHandler>[0]

function renderVendor({ answer, canEdit = true }: { answer?: Answer; canEdit?: boolean } = {}) {
  server.use(vendorDetailHandler(answer).handler)
  renderWithQuery(
    <>
      <VendorDetail id={KARIM.id} canEdit={canEdit} />
      <Toaster />
    </>,
  )
}

const details = () => screen.getByRole('region', { name: 'Details' })
const loaded = () => screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })

async function openEdit() {
  await loaded()
  await userEvent.click(within(details()).getByRole('button', { name: 'Edit details' }))
  return screen.getByRole('dialog', { name: 'Edit details' })
}

describe('VendorDetail, the page (spec M3-02 AC-9)', () => {
  it('shows the code, name, dates and At a glance', async () => {
    renderVendor()

    await loaded()
    expect(screen.getByText('Added November 15th, 2026 · Changed November 28th, 2026')).toBeInTheDocument()
    const glance = screen.getByRole('complementary', { name: 'At a glance' })
    for (const text of [
      'TVN-001',
      'Hotel',
      'Restaurant',
      'Karim Baig',
      '+92 300 1234567',
      'Skardu',
      '1 hotel · 0 vehicles',
    ]) {
      expect(glance).toHaveTextContent(text)
    }
    expect(within(glance).getByRole('link', { name: 'WhatsApp Karim Baig' })).toHaveAttribute(
      'href',
      'https://wa.me/923001234567',
    )
  })

  it('shows the Details summary and every saved field, with WhatsApp and Call', async () => {
    renderVendor()

    await loaded()
    expect(details()).toHaveTextContent('Hotel, Restaurant · Karim Baig · +92 300 1234567 · Skardu')
    for (const text of [
      'Abbas Baig · +92 345 1234567',
      'Main Bazaar, near Yadgar Chowk, Skardu',
      'Prefers WhatsApp.',
    ]) {
      expect(details()).toHaveTextContent(text)
    }
    expect(within(details()).getByRole('link', { name: 'Call Karim Baig' })).toHaveAttribute(
      'href',
      'tel:+923001234567',
    )
  })

  it('opens a section full screen from its line below 1280 px (layout 2)', async () => {
    renderVendor()
    await loaded()

    await userEvent.click(screen.getByRole('button', { name: /^Details Hotel, Restaurant/ }))

    const sheet = screen.getByRole('dialog', { name: 'Details' })
    expect(sheet).toHaveTextContent('Main Bazaar, near Yadgar Chowk, Skardu')
    expect(within(sheet).getByRole('button', { name: 'Edit details' })).toBeInTheDocument()
  })
})

describe('VendorDetail, hotels and vehicles (spec M3-02 AC-11)', () => {
  it('lists the linked hotels and vehicles with their counts', async () => {
    renderVendor()

    await loaded()
    const linked = screen.getByRole('region', { name: 'Hotels and vehicles' })
    expect(linked).toHaveTextContent('1 hotel · 0 vehicles')
    expect(within(linked).getByRole('listitem')).toHaveTextContent('Karim Hotel Skardu')
  })

  it('says when nothing is linked', async () => {
    renderVendor({ answer: () => HttpResponse.json({ ...KARIM, hotels: [] }) })

    await loaded()
    expect(screen.getByRole('region', { name: 'Hotels and vehicles' })).toHaveTextContent(
      'No hotels or vehicles linked yet.',
    )
  })
})

describe('VendorDetail, edit details (spec M3-02 AC-10)', () => {
  it('opens filled in, with "No changes yet" and Save off until something changes', async () => {
    renderVendor()
    const dialog = await openEdit()

    expect(within(dialog).getByRole('textbox', { name: 'Name' })).toHaveValue('Karim Hotel Skardu')
    expect(within(dialog).getByRole('checkbox', { name: 'Restaurant' })).toBeChecked()
    expect(dialog).toHaveTextContent('No changes yet')
    expect(within(dialog).getByRole('button', { name: 'Save' })).toBeDisabled()

    await userEvent.clear(within(dialog).getByRole('textbox', { name: 'City (optional)' }))
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'City (optional)' }), 'Hunza')

    expect(dialog).toHaveTextContent('You have unsaved changes')
    expect(within(dialog).getByRole('button', { name: 'Save' })).toBeEnabled()
  })

  it('sends only the changed fields once, toasts and closes, and shows the saved values', async () => {
    const held = holdAnswer()
    const update = updateVendorHandler(async (request) => {
      await held.held
      return HttpResponse.json({ ...KARIM, ...((await request.json()) as object) })
    })
    renderVendor()
    rememberSave<object>(update, (saved) => vendorDetailHandler(() => HttpResponse.json(saved)))
    const dialog = await openEdit()

    await userEvent.clear(within(dialog).getByRole('textbox', { name: 'City (optional)' }))
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'City (optional)' }), 'Hunza')
    await userEvent.clear(within(dialog).getByRole('textbox', { name: 'Notes (optional)' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    expect(await within(dialog).findByRole('button', { name: 'Saving' })).toBeDisabled()
    held.release()

    expect(await screen.findByText('Details saved')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit details' })).not.toBeInTheDocument())
    expect(update.requests).toHaveLength(1)
    expect(await update.requests[0]!.json()).toEqual({ city: 'Hunza', notes: null })
    expect(details()).toHaveTextContent('Hotel, Restaurant · Karim Baig · +92 300 1234567 · Hunza')
  })

  it('keeps the dialog with the API field error or the network line when the save fails', async () => {
    let answer = () => apiError(400, 'Validation failed', [{ field: 'name', message: 'Name is too long' }])
    server.use(updateVendorHandler(() => answer()).handler)
    renderVendor()
    const dialog = await openEdit()
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Name' }), ' Inn')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    expect(await within(dialog).findByText('Name is too long')).toBeInTheDocument()

    answer = () => HttpResponse.error()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    expect(
      await within(dialog).findByText('We could not reach the server. Please try again in a minute.'),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('textbox', { name: 'Name' })).toHaveValue('Karim Hotel Skardu Inn')
  })
})

describe('VendorDetail, archive (spec M3-02 AC-7)', () => {
  it('archives from the page, with a toast, and goes back to the list', async () => {
    const archive = archiveVendorHandler()
    server.use(archive.handler)
    renderVendor()
    await loaded()

    await userEvent.click(screen.getByRole('button', { name: 'Archive vendor' }))
    const dialog = screen.getByRole('alertdialog', { name: 'Archive Karim Hotel Skardu?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Vendor archived')).toBeInTheDocument()
    expect(push).toHaveBeenCalledWith('/admin/vendors')
    expect(archive.requests).toHaveLength(1)
  })
})

describe('VendorDetail, read only and states (spec M3-02 AC-12, Error behavior)', () => {
  it('shows "Read only" and no Edit or Archive to a role that only reads', async () => {
    renderVendor({ canEdit: false })

    await loaded()
    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit details' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Archive vendor' })).not.toBeInTheDocument()
  })

  it('shows "Vendor not found" with the way back for an unknown or archived id', async () => {
    renderVendor({ answer: () => apiError(404, 'Vendor not found') })

    expect(await screen.findByRole('heading', { name: 'Vendor not found' })).toBeInTheDocument()
    expect(screen.getByText('It may have been archived, or the link is wrong.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to vendors' })).toHaveAttribute('href', '/admin/vendors')
  })

  it('shows the load error with Try again, which asks again', async () => {
    let fail = true
    renderVendor({ answer: () => (fail ? HttpResponse.error() : HttpResponse.json(KARIM)) })

    expect(await screen.findByText('We could not load this vendor')).toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await loaded()
  })
})
