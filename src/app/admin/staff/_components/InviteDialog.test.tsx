import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { inviteShareLink } from '@/lib/staff'
import { createdInvite, createInviteHandler } from '@/test/handlers/staff'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { openedEarlier, renderWithQuery } from '@/test/render'

import InviteDialog from './InviteDialog'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

/** The dialog as the page drives it: a button opens it, Done and Cancel close it. */
const Harness = () => {
  const [open, setOpen] = useState(true)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open invite
      </button>
      <InviteDialog open={open} onOpenChange={setOpen} />
      <Toaster />
    </>
  )
}

type Answer = (request: Request) => Response | Promise<Response>

function renderInvite(answer?: Answer) {
  const create = createInviteHandler(answer)
  server.use(create.handler)
  const view = renderWithQuery(<Harness />)
  return { create, ...view }
}

const dialog = () => screen.getByRole('dialog', { name: 'Invite staff' })
const email = () => within(dialog()).getByRole('textbox', { name: 'Email' })
const send = () => within(dialog()).getByRole('button', { name: 'Send invite' })

describe('InviteDialog, the form (spec M2-06 AC-6)', () => {
  it('offers the four roles with Sales picked, and the note', () => {
    renderInvite()

    expect(dialog()).toHaveAccessibleDescription('They get an email with a link to set their name and password.')
    const roles = within(dialog()).getByRole('group', { name: 'Role' })
    expect(
      within(roles)
        .getAllByRole('radio')
        .map((radio) => radio.getAttribute('value')),
    ).toEqual(['admin', 'sales', 'operations', 'accounts'])
    expect(within(roles).getByRole('radio', { name: 'Sales' })).toBeChecked()
    expect(
      within(dialog()).getByText(
        'We email the invite. The link works for 7 days, and only the super admin can invite an admin.',
      ),
    ).toBeInTheDocument()
  })

  it('sends one invite with the email and role, busy while it runs', async () => {
    let release = () => {}
    const { create } = renderInvite(
      () =>
        new Promise((resolve) => {
          release = () => resolve(HttpResponse.json(createdInvite({ role: 'admin' }), { status: 201 }))
        }),
    )

    await userEvent.type(email(), ' Kiran.Ali@example.com ')
    await userEvent.click(within(dialog()).getByRole('radio', { name: 'Admin' }))
    await userEvent.click(send())

    const busy = await within(dialog()).findByRole('button', { name: 'Sending' })
    expect(busy).toBeDisabled()
    await userEvent.click(busy)
    release()

    expect(await within(dialog()).findByText('Invite sent to kiran.ali@example.com')).toBeInTheDocument()
    expect(create.requests).toHaveLength(1)
    expect(await create.requests[0]!.json()).toEqual({ email: 'Kiran.Ali@example.com', role: 'admin' })
  })

  it('catches a bad email before sending', async () => {
    const { create } = renderInvite()

    await userEvent.type(email(), 'kiran')
    await userEvent.click(send())

    expect(await within(dialog()).findByText('Enter an email address like name@example.com')).toBeInTheDocument()
    expect(email()).toHaveAttribute('aria-invalid', 'true')
    expect(create.requests).toHaveLength(0)
  })

  it('shows the 409 under Email and keeps the form', async () => {
    renderInvite(() => apiError(409, 'An account with this email already exists'))

    await userEvent.type(email(), 'ayesha.khan@example.com')
    await userEvent.click(send())

    expect(await within(dialog()).findByText('An account with this email already exists')).toBeInTheDocument()
    expect(email()).toHaveAttribute('aria-invalid', 'true')
    expect(email()).toHaveValue('ayesha.khan@example.com')
  })

  it('keeps the values when the invite cannot be sent', async () => {
    renderInvite(() => HttpResponse.error())

    await userEvent.type(email(), 'kiran.ali@example.com')
    await userEvent.click(send())

    expect(await within(dialog()).findByRole('alert')).toHaveTextContent(
      'We could not send the invite. Check your connection and try again.',
    )
    expect(email()).toHaveValue('kiran.ali@example.com')
  })

  it('grows in, without motion when reduced', () => {
    renderInvite()

    expect(dialog()).toHaveClass('motion-reduce:animate-none')
  })

  it('is a card with a gap around it on phones (spec M9-06 AC-2)', () => {
    renderInvite()

    expect(dialog()).toHaveClass('inset-x-4', 'bottom-4', 'rounded-2xl', 'max-h-viewport-lg')
    expect(dialog()).not.toHaveClass('rounded-b-none')
  })
})

describe('InviteDialog, the sent panel (spec M2-06 AC-7)', () => {
  it('shows the link once, copies it and shares it on WhatsApp, and refreshes the invites', async () => {
    const user = userEvent.setup()
    const { client } = renderInvite()
    const lists = [['admin', 'staff', 'list']]
    const nowOld = openedEarlier(client, ...lists)

    await user.type(email(), 'kiran.ali@example.com')
    await user.click(send())

    expect(await within(dialog()).findByText('Invite sent to kiran.ali@example.com')).toBeInTheDocument()
    expect(within(dialog()).getByText('Sales · the link works until December 3rd, 2026.')).toBeInTheDocument()
    expect(within(dialog()).getByRole('textbox', { name: 'Invite link' })).toHaveValue(createdInvite().inviteUrl)
    expect(
      within(dialog()).getByText('This link is shown only once. Share it if the email does not arrive.'),
    ).toBeInTheDocument()
    expect(within(dialog()).getByRole('link', { name: 'Share on WhatsApp' })).toHaveAttribute(
      'href',
      inviteShareLink(createdInvite()),
    )
    expect(nowOld()).toEqual(lists)

    await user.click(within(dialog()).getByRole('button', { name: 'Copy link' }))
    expect(await within(dialog()).findByRole('button', { name: 'Copied' })).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe(createdInvite().inviteUrl)
  })

  it('closes with Done, and opens again on a fresh form without the link', async () => {
    renderInvite()
    await userEvent.type(email(), 'kiran.ali@example.com')
    await userEvent.click(send())
    await within(dialog()).findByText('Invite sent to kiran.ali@example.com')

    await userEvent.click(within(dialog()).getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await userEvent.click(screen.getByRole('button', { name: 'Open invite' }))

    expect(email()).toHaveValue('')
    expect(within(dialog()).queryByRole('textbox', { name: 'Invite link' })).not.toBeInTheDocument()
  })
})
