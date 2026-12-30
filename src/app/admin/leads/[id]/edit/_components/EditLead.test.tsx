import { Toaster } from '@/app/_components/ui/sonner'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { LEAD_ID, leadDetail, leadHandler, ME, updateLeadHandler } from '@/test/handlers/lead-detail'
import { quoteOptions } from '@/test/handlers/quote'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import EditLead from './EditLead'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const push = vi.fn()

beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ push, replace: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

type Lead = ReturnType<typeof leadDetail>

function renderEdit({
  lead = leadDetail(),
  get = leadHandler(() => HttpResponse.json(lead)),
  update = updateLeadHandler(() => HttpResponse.json(lead)),
}: { lead?: Lead; get?: ReturnType<typeof leadHandler>; update?: ReturnType<typeof updateLeadHandler> } = {}) {
  server.use(get.handler, update.handler)
  renderWithQuery(
    <>
      <EditLead id={LEAD_ID} options={quoteOptions} me={{ ...ME }} />
      <Toaster />
    </>,
  )
  return { get, update }
}

const nameField = () => screen.findByRole('textbox', { name: 'Name' })
const save = () => screen.getByRole('button', { name: 'Save changes' })

describe('EditLead, opening (spec M4-02 AC-7, UI states)', () => {
  it("fills the form with the lead's details under its header", async () => {
    renderEdit()

    expect(await nameField()).toHaveValue('Hamza Iqbal')
    expect(screen.getByRole('heading', { level: 1, name: 'Edit details' })).toBeInTheDocument()
    expect(screen.getByText('TV 2611.58')).toBeInTheDocument()
    expect(screen.getByText('Hamza Iqbal · website lead, received November 17th, 2026')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Phone' })).toHaveValue('301 4567890')
    expect(screen.getByRole('textbox', { name: 'City (optional)' })).toHaveValue('Lahore')
    expect(screen.getByRole('radio', { name: 'A trip' })).toBeChecked()
    expect(screen.getByRole('textbox', { name: 'What the customer said' })).toHaveValue(
      'Can we get a room with a heater? We are travelling with our 6-year-old son.',
    )
    expect(screen.getByText("Status and who it is assigned to change on the lead's page.")).toBeInTheDocument()
  })

  it('keeps a website lead on Website, and lets other sources change', async () => {
    renderEdit()

    await nameField()
    expect(screen.getByText('A website lead keeps Website.')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: /^Source/ })).not.toBeInTheDocument()
  })

  it('offers the sources for a lead added by staff', async () => {
    renderEdit({ lead: leadDetail({ source: 'call' }) })

    await nameField()
    const source = screen.getByRole('group', { name: /^Source/ })
    expect(within(source).getByRole('radio', { name: 'Call' })).toBeChecked()
  })

  it('shows the loading, error and not-found states', async () => {
    renderEdit({ get: leadHandler(() => apiError(500, 'Internal server error')) })
    expect(screen.getByRole('region', { name: 'Loading the lead' })).toBeInTheDocument()
    expect(await screen.findByText('We could not load this lead')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })

  it('shows "We could not find this lead" for a 404', async () => {
    renderEdit({ get: leadHandler(() => apiError(404, 'Lead not found')) })

    expect(await screen.findByText('We could not find this lead')).toBeInTheDocument()
  })
})

describe('EditLead, saving (spec M4-02 AC-8, AC-10)', () => {
  it('sends only the changed fields, then shows the toast and opens the lead', async () => {
    const { update } = renderEdit()

    await nameField()
    await userEvent.clear(screen.getByRole('textbox', { name: 'City (optional)' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'City (optional)' }), 'Karachi')
    await userEvent.clear(screen.getByRole('textbox', { name: 'Email (optional)' }))
    await userEvent.click(save())

    expect(await screen.findByText('Lead updated')).toBeInTheDocument()
    expect(push).toHaveBeenCalledWith(`/admin/leads/${LEAD_ID}`)
    expect(update.requests).toHaveLength(1)
    expect(await update.requests[0]!.json()).toEqual({ city: 'Karachi', email: null })
  })

  it('opens the lead and sends nothing when nothing changed', async () => {
    const { update } = renderEdit()

    await nameField()
    await userEvent.click(save())

    await waitFor(() => expect(push).toHaveBeenCalledWith(`/admin/leads/${LEAD_ID}`))
    expect(update.requests).toHaveLength(0)
  })

  it('keeps the form filled in when saving fails', async () => {
    renderEdit({ update: updateLeadHandler(() => apiError(500, 'Internal server error')) })

    await userEvent.type(await nameField(), ' Jr')
    await userEvent.click(save())

    expect(await screen.findByText('We could not save the lead')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Hamza Iqbal Jr')
    expect(push).not.toHaveBeenCalled()
  })

  it('shows "We could not find this lead" when the lead is gone on save', async () => {
    renderEdit({ update: updateLeadHandler(() => apiError(404, 'Lead not found')) })

    await userEvent.type(await nameField(), ' Jr')
    await userEvent.click(save())

    expect(await screen.findByText('We could not find this lead')).toBeInTheDocument()
  })
})

describe('EditLead, the profession (spec M9-11 AC-2, AC-3)', () => {
  const profession = () => screen.getByRole('textbox', { name: 'Profession (optional)' })

  it('holds the saved profession and saves a changed one', async () => {
    const { update } = renderEdit({ lead: leadDetail({ profession: 'Teacher' }) })

    await nameField()
    expect(profession()).toHaveValue('Teacher')
    await userEvent.clear(profession())
    await userEvent.type(profession(), 'Doctor')
    await userEvent.click(save())

    await waitFor(() => expect(update.requests).toHaveLength(1))
    expect(await update.requests[0]!.json()).toEqual({ profession: 'Doctor' })
  })

  it('removes the saved profession when the field is emptied', async () => {
    const { update } = renderEdit({ lead: leadDetail({ profession: 'Teacher' }) })

    await nameField()
    await userEvent.clear(profession())
    await userEvent.click(save())

    await waitFor(() => expect(update.requests).toHaveLength(1))
    expect(await update.requests[0]!.json()).toEqual({ profession: null })
  })
})
