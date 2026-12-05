import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import type { StaffMember } from '@/lib/staff'
import { BILAL, team, updateStaffHandler } from '@/test/handlers/staff'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import RoleDialog from './RoleDialog'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

type Answer = (request: Request) => Response | Promise<Response>

function renderRole({ member = BILAL, answer }: { member?: StaffMember; answer?: Answer } = {}) {
  const update = updateStaffHandler(answer)
  server.use(update.handler)
  const onOpenChange = vi.fn()
  const view = renderWithQuery(
    <>
      <RoleDialog open member={member} onOpenChange={onOpenChange} />
      <Toaster />
    </>,
  )
  return { update, onOpenChange, ...view }
}

const dialog = () => screen.getByRole('dialog', { name: 'Change role' })
const pick = (role: string) => userEvent.click(within(dialog()).getByRole('radio', { name: role }))
const save = () => within(dialog()).getByRole('button', { name: 'Save role' })
const WARNING = 'Moving someone to Operations or Accounts unassigns their open leads.'

describe('RoleDialog (spec M2-06 AC-8)', () => {
  it('shows the person and their role, with the five roles and Save off until a change', () => {
    renderRole()

    expect(dialog()).toHaveAccessibleDescription('The new role applies the next time they open a page.')
    expect(within(dialog()).getByText('Bilal Ahmed')).toBeInTheDocument()
    expect(within(dialog()).getByText('Now Sales')).toBeInTheDocument()
    const radios = within(within(dialog()).getByRole('group', { name: 'Role' })).getAllByRole('radio')
    expect(radios.map((radio) => radio.getAttribute('value'))).toEqual([
      'super_admin',
      'admin',
      'sales',
      'operations',
      'accounts',
    ])
    expect(within(dialog()).getByRole('radio', { name: 'Sales' })).toBeChecked()
    expect(save()).toBeDisabled()
  })

  it('warns when a lead holder moves to Operations or Accounts', async () => {
    renderRole()

    await pick('Operations')
    expect(within(dialog()).getByText(WARNING)).toBeInTheDocument()
    await pick('Admin')
    expect(within(dialog()).queryByText(WARNING)).not.toBeInTheDocument()
  })

  it('does not warn for someone who holds no leads', async () => {
    renderRole({ member: team[3]! })

    await pick('Accounts')

    expect(within(dialog()).queryByText(WARNING)).not.toBeInTheDocument()
  })

  it('sends only the role, confirms with a toast, closes and refreshes staff, leads and the dashboard', async () => {
    // The answer waits until the busy state was checked, so a slow test run cannot skip past it.
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const { update, onOpenChange, client } = renderRole({
      answer: async (request) => {
        await gate
        return HttpResponse.json({ ...BILAL, ...((await request.json()) as object) })
      },
    })
    const invalidate = vi.spyOn(client, 'invalidateQueries')

    await pick('Admin')
    await userEvent.click(save())

    expect(await within(dialog()).findByRole('button', { name: 'Saving' })).toBeDisabled()
    release()
    expect((await screen.findAllByText('Role changed'))[0]).toBeInTheDocument()
    expect(screen.getAllByText('Bilal Ahmed is now Admin.')[0]).toBeInTheDocument()
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(update.requests).toHaveLength(1)
    expect(new URL(update.requests[0]!.url).pathname).toBe(`/api/v1/admin/staff/${BILAL.id}`)
    expect(await update.requests[0]!.json()).toEqual({ role: 'admin' })
    for (const queryKey of [
      ['admin', 'staff'],
      ['admin', 'leads'],
      ['admin', 'dashboard'],
    ]) {
      expect(invalidate).toHaveBeenCalledWith({ queryKey })
    }
  })

  it("shows the API's 409 in the dialog and stays open", async () => {
    const { onOpenChange } = renderRole({
      answer: () => apiError(409, 'There must be at least one active super admin'),
    })

    await pick('Operations')
    await userEvent.click(save())

    expect(await within(dialog()).findByRole('alert')).toHaveTextContent(
      'There must be at least one active super admin',
    )
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('says the role could not change on any other failure', async () => {
    renderRole({ answer: () => apiError(500, 'Internal server error') })

    await pick('Admin')
    await userEvent.click(save())

    await waitFor(() =>
      expect(within(dialog()).getByRole('alert')).toHaveTextContent('We could not change the role. Try again.'),
    )
    expect(within(dialog()).getByRole('radio', { name: 'Admin' })).toBeChecked()
  })
})
