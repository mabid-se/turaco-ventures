import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { BILAL, cancelInviteHandler, FARHAN, invites, team, updateStaffHandler } from '@/test/handlers/staff'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { openedEarlier, renderWithQuery } from '@/test/render'

import StaffConfirm, { type ConfirmAction } from './StaffConfirm'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

type Answer = (request: Request) => Response | Promise<Response>

function renderConfirm(
  action: ConfirmAction,
  { update: updateAnswer, cancel: cancelAnswer }: { update?: Answer; cancel?: Answer } = {},
) {
  const update = updateStaffHandler(updateAnswer)
  const cancel = cancelInviteHandler(cancelAnswer)
  server.use(update.handler, cancel.handler)
  const onOpenChange = vi.fn()
  const view = renderWithQuery(
    <>
      <StaffConfirm open action={action} onOpenChange={onOpenChange} />
      <Toaster />
    </>,
  )
  return { update, cancel, onOpenChange, ...view }
}

const dialog = () => screen.getByRole('alertdialog')
const press = (name: string) => userEvent.click(within(dialog()).getByRole('button', { name }))
const firstToast = async (text: string) => (await screen.findAllByText(text))[0]

describe('StaffConfirm, deactivate and reactivate (spec M2-06 AC-9)', () => {
  it('deactivates after the confirm, with a toast, and refreshes the leads too', async () => {
    const { update, onOpenChange, client } = renderConfirm({ kind: 'deactivate', member: BILAL })
    const lists = [['admin', 'leads', 'list']]
    const nowOld = openedEarlier(client, ...lists)

    expect(dialog()).toHaveAccessibleName('Deactivate Bilal Ahmed?')
    expect(dialog()).toHaveAccessibleDescription('Deactivating signs them out everywhere.')
    expect(
      within(dialog()).getByText(
        'Bilal Ahmed is signed out at once and cannot sign in until you reactivate them. Their open leads become unassigned, so an admin can give them to someone else.',
      ),
    ).toBeInTheDocument()
    expect(within(dialog()).getByRole('button', { name: 'Keep active' })).toBeInTheDocument()
    await press('Deactivate')

    expect(await firstToast('Bilal Ahmed deactivated')).toBeInTheDocument()
    expect(screen.getAllByText('They were signed out everywhere.')[0]).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({ isActive: false })
    expect(update.requests).toHaveLength(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(nowOld()).toEqual(lists)
  })

  it('leaves leads out of the text for someone who holds none', () => {
    renderConfirm({ kind: 'deactivate', member: team[3]! })

    expect(
      within(dialog()).getByText('Usman Tariq is signed out at once and cannot sign in until you reactivate them.'),
    ).toBeInTheDocument()
  })

  it('reactivates after the confirm, with a toast', async () => {
    const { update } = renderConfirm(
      { kind: 'reactivate', member: FARHAN },
      { update: async (request) => Response.json({ ...FARHAN, ...((await request.json()) as object) }) },
    )

    expect(dialog()).toHaveAccessibleName('Reactivate Farhan Qadir?')
    expect(dialog()).toHaveAccessibleDescription('They can sign in again.')
    expect(
      within(dialog()).getByText(
        'Farhan Qadir can sign in again with their Sales role. Leads they had before are not given back.',
      ),
    ).toBeInTheDocument()
    await press('Reactivate')

    expect(await firstToast('Farhan Qadir reactivated')).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({ isActive: true })
  })

  it("shows the API's 409, or the mockup's line on any other failure, and stays open", async () => {
    const { onOpenChange } = renderConfirm(
      { kind: 'deactivate', member: BILAL },
      { update: () => apiError(409, 'There must be at least one active super admin') },
    )

    await press('Deactivate')
    expect(await within(dialog()).findByRole('alert')).toHaveTextContent(
      'There must be at least one active super admin',
    )
    server.use(updateStaffHandler(() => apiError(500, 'Internal server error')).handler)
    await press('Deactivate')

    expect(await within(dialog()).findByText('We could not deactivate this account. Try again.')).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})

describe('StaffConfirm, cancel invite (spec M2-06 AC-10)', () => {
  const imran = invites[1]!

  it('cancels after the confirm, with a toast, and refreshes the invites', async () => {
    const { cancel, client } = renderConfirm({ kind: 'cancel', invite: imran })
    const lists = [['admin', 'staff', 'list']]
    const nowOld = openedEarlier(client, ...lists)

    expect(dialog()).toHaveAccessibleName('Cancel this invite?')
    expect(dialog()).toHaveAccessibleDescription('The link stops working.')
    expect(
      within(dialog()).getByText(
        'The invite for imran.shah@example.com stops working at once. You can send a new invite later.',
      ),
    ).toBeInTheDocument()
    expect(within(dialog()).getByRole('button', { name: 'Keep invite' })).toBeInTheDocument()
    await press('Cancel invite')

    expect(await firstToast('Invite cancelled')).toBeInTheDocument()
    expect(screen.getAllByText('The link no longer works.')[0]).toBeInTheDocument()
    expect(new URL(cancel.requests[0]!.url).pathname).toBe(`/api/v1/admin/staff/invites/${imran.id}`)
    expect(nowOld()).toEqual(lists)
  })

  it("shows the API's 404 and refreshes the lists", async () => {
    const { client } = renderConfirm(
      { kind: 'cancel', invite: imran },
      { cancel: () => apiError(404, 'Invite not found') },
    )
    const invalidate = vi.spyOn(client, 'invalidateQueries')

    await press('Cancel invite')

    expect(await within(dialog()).findByRole('alert')).toHaveTextContent('Invite not found')
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['admin', 'staff'] })
  })
})
