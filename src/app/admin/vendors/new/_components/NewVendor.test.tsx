import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { apiError } from '@/test/handlers/staff-invites'
import { createVendorHandler } from '@/test/handlers/vendors'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import NewVendor from './NewVendor'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const push = vi.fn()

beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push } as unknown as ReturnType<typeof useRouter>)
})

function renderNew(answer?: Parameters<typeof createVendorHandler>[0]) {
  const create = createVendorHandler(answer)
  server.use(create.handler)
  renderWithQuery(
    <>
      <NewVendor />
      <Toaster />
    </>,
  )
  return { create }
}

async function fillRequired() {
  await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'Karim Jeeps Skardu')
  await userEvent.click(screen.getByRole('checkbox', { name: 'Transport' }))
  await userEvent.type(screen.getByRole('textbox', { name: 'Phone' }), '300 1234567')
}

describe('NewVendor (spec M3-02 AC-8)', () => {
  it('shows the Details form only, with the hint about the code', () => {
    renderNew()

    expect(screen.getByRole('heading', { level: 1, name: 'Add vendor' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Save the details first. The vendor gets its code (such as TVN-043) and the other sections open.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Nothing saved yet. The code and highlights appear once the vendor is added.'),
    ).toBeVisible()
    for (const name of ['Name', 'Contact person (optional)', 'Second contact (optional)', 'City (optional)']) {
      expect(screen.getByRole('textbox', { name })).toBeInTheDocument()
    }
    expect(screen.getAllByRole('checkbox')).toHaveLength(9)
    expect(screen.getByRole('link', { name: 'Cancel' })).toHaveAttribute('href', '/admin/vendors')
  })

  it('asks for the name, a type and the phone before sending', async () => {
    const { create } = renderNew()

    await userEvent.click(screen.getByRole('button', { name: 'Add vendor' }))

    expect(await screen.findByText("Enter the vendor's name")).toBeInTheDocument()
    expect(screen.getByText('Pick at least one type')).toBeInTheDocument()
    expect(screen.getByText('Enter a phone number, for example 300 1234567')).toBeInTheDocument()
    expect(create.requests).toHaveLength(0)
  })

  it('adds the vendor once, with a toast, and opens its page', async () => {
    const held = holdAnswer()
    const { create } = renderNew(async (request) => {
      await held.held
      const body = (await request.json()) as object
      return HttpResponse.json({ ...body, id: 'new-vendor-id', code: 'TVN-043' }, { status: 201 })
    })
    await fillRequired()
    await userEvent.type(screen.getByRole('textbox', { name: 'City (optional)' }), 'Skardu')

    await userEvent.click(screen.getByRole('button', { name: 'Add vendor' }))
    const busy = await screen.findByRole('button', { name: 'Adding' })
    expect(busy).toBeDisabled()
    held.release()

    expect(await screen.findByText('Vendor added')).toBeInTheDocument()
    expect(screen.getByText('TVN-043 is ready.')).toBeInTheDocument()
    expect(push).toHaveBeenCalledWith('/admin/vendors/new-vendor-id')
    expect(create.requests).toHaveLength(1)
    expect(await create.requests[0]!.json()).toEqual({
      name: 'Karim Jeeps Skardu',
      types: ['transport'],
      countryCode: '+92',
      phoneNumber: '300 1234567',
      city: 'Skardu',
    })
  })

  it('shows API field errors on their fields and keeps the form', async () => {
    renderNew(() => apiError(400, 'Validation failed', [{ field: 'phoneNumber', message: 'This number is not valid' }]))
    await fillRequired()

    await userEvent.click(screen.getByRole('button', { name: 'Add vendor' }))

    expect(await screen.findByText('This number is not valid')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Karim Jeeps Skardu')
    expect(push).not.toHaveBeenCalled()
  })

  it('shows the network line when the server cannot be reached', async () => {
    renderNew(() => HttpResponse.error())
    await fillRequired()

    await userEvent.click(screen.getByRole('button', { name: 'Add vendor' }))

    expect(await screen.findByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
  })
})
