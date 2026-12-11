import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { components } from '@/lib/api/generated/schema'
import {
  allCategoriesHandler,
  allExpenseCategories,
  createCategoryHandler,
  updateCategoryHandler,
} from '@/test/handlers/expenses'
import { apiFailure } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import ManageCategories from '.'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

type Category = components['schemas']['ExpenseCategoryDto']
type Answer = (request: Request) => Response | Promise<Response>

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

const TAKEN = 'An expense category with this name already exists'

/** The list as the API holds it: a save changes it, so the refetch shows the change. */
function showDialog({ create, update }: { create?: Answer; update?: Answer } = {}) {
  let categories: Category[] = [...allExpenseCategories]
  const list = allCategoriesHandler(() => HttpResponse.json({ data: categories }))
  const added = createCategoryHandler(
    create ??
      (async (request) => {
        const { name } = (await request.json()) as { name: string }
        categories = [...categories, { id: 'cat-guide', name, isActive: true }]
        return HttpResponse.json(categories.at(-1), { status: 201 })
      }),
  )
  const changed = updateCategoryHandler(
    update ??
      (async (request) => {
        const id = new URL(request.url).pathname.split('/').at(-1)
        const patch = (await request.json()) as Partial<Category>
        categories = categories.map((item) => (item.id === id ? { ...item, ...patch } : item))
        return HttpResponse.json(categories.find((item) => item.id === id))
      }),
  )
  server.use(list.handler, added.handler, changed.handler)
  renderWithQuery(<ManageCategories />)
  return { list, added, changed }
}

const open = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Manage categories' }))
  return screen.findByRole('dialog', { name: 'Manage categories' })
}
const bodyOf = async (requests: Request[]) => (await requests.at(-1)!.clone().json()) as Record<string, unknown>
const rowOf = (name: string) => {
  const rows = within(screen.getByRole('list', { name: 'Expense categories' })).getAllByRole('listitem')
  return within(rows.find((row) => within(row).queryByText(name, { selector: 'span' }))!)
}

describe('ManageCategories, the list and Add (spec M6-04 AC-8)', () => {
  it('lists every category by name, a turned-off one marked Not in use', async () => {
    showDialog()

    const dialog = within(await open())
    expect(dialog.getByText('Used to sort the expenses of every trip run.')).toBeInTheDocument()
    const list = within(await dialog.findByRole('list', { name: 'Expense categories' }))
    expect(list.getAllByRole('listitem')).toHaveLength(11)
    expect(rowOf('Porter').getByText('Not in use')).toBeInTheDocument()
    expect(rowOf('Porter').getByRole('button', { name: 'Turn on Porter' })).toBeInTheDocument()
    expect(rowOf('Fuel').getByRole('button', { name: 'Turn off Fuel' })).toBeInTheDocument()
    expect(
      dialog.getByText(
        'A category that is turned off is hidden from new expenses; older expenses keep it. Categories are never deleted.',
      ),
    ).toBeInTheDocument()
  })

  it('adds a category once, shows Adding…, then lists it and empties the field', async () => {
    const answer = holdAnswer()
    let categories = [...allExpenseCategories]
    const { added } = showDialog({
      create: async () => {
        await answer.held
        categories = [...categories, { id: 'cat-guide', name: 'Guide', isActive: true }]
        return HttpResponse.json(categories.at(-1), { status: 201 })
      },
    })
    server.use(allCategoriesHandler(() => HttpResponse.json({ data: categories })).handler)

    const dialog = within(await open())
    const field = dialog.getByRole('textbox', { name: 'New category' })
    expect(field).toHaveAttribute('placeholder', 'For example: Porter')
    await userEvent.type(field, ' Guide ')
    await userEvent.click(dialog.getByRole('button', { name: 'Add' }))
    expect(await dialog.findByRole('button', { name: 'Adding…' })).toBeDisabled()
    answer.release()

    expect(await dialog.findByText('Guide', { selector: 'span' })).toBeInTheDocument()
    expect(added.requests).toHaveLength(1)
    expect(await bodyOf(added.requests)).toEqual({ name: 'Guide' })
    expect(field).toHaveValue('')
  })

  it('asks for 2 to 40 characters before sending', async () => {
    const { added } = showDialog()

    const dialog = within(await open())
    await userEvent.type(dialog.getByRole('textbox', { name: 'New category' }), 'G')
    await userEvent.click(dialog.getByRole('button', { name: 'Add' }))

    expect(await dialog.findByText('Use 2 to 40 characters.')).toBeInTheDocument()
    expect(added.requests).toHaveLength(0)
  })

  it("shows the API's 409 under the field", async () => {
    showDialog({ create: () => apiFailure(409, TAKEN) })

    const dialog = within(await open())
    const field = dialog.getByRole('textbox', { name: 'New category' })
    await userEvent.type(field, 'fuel')
    await userEvent.click(dialog.getByRole('button', { name: 'Add' }))

    expect(await dialog.findByText(TAKEN)).toBeInTheDocument()
    expect(field).toHaveAttribute('aria-invalid', 'true')
  })

  it('says when the server cannot be reached, and closes on Done', async () => {
    showDialog({ create: () => HttpResponse.error() })

    const dialog = within(await open())
    await userEvent.type(dialog.getByRole('textbox', { name: 'New category' }), 'Guide')
    await userEvent.click(dialog.getByRole('button', { name: 'Add' }))

    expect(await dialog.findByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

describe('ManageCategories, rename, turn off and turn on (spec M6-04 AC-9)', () => {
  it('renames a category and shows the new name', async () => {
    const { changed } = showDialog()

    const dialog = within(await open())
    await userEvent.click(await dialog.findByRole('button', { name: 'Rename Meals' }))
    const field = dialog.getByRole('textbox', { name: 'New name for Meals' })
    expect(field).toHaveValue('Meals')
    expect(dialog.getByText('Older expenses show the new name too.')).toBeInTheDocument()
    await userEvent.clear(field)
    await userEvent.type(field, 'Meals and tea')
    await userEvent.click(dialog.getByRole('button', { name: 'Save name' }))

    expect(await dialog.findByText('Meals and tea', { selector: 'span' })).toBeInTheDocument()
    expect(await bodyOf(changed.requests)).toEqual({ name: 'Meals and tea' })
    expect(new URL(changed.requests[0]!.url).pathname).toMatch(/\/cat-meals$/)
  })

  it("keeps the rename open with the API's 409, and Cancel closes it", async () => {
    showDialog({ update: () => apiFailure(409, TAKEN) })

    const dialog = within(await open())
    await userEvent.click(await dialog.findByRole('button', { name: 'Rename Meals' }))
    const field = dialog.getByRole('textbox', { name: 'New name for Meals' })
    await userEvent.clear(field)
    await userEvent.type(field, 'Fuel')
    await userEvent.click(dialog.getByRole('button', { name: 'Save name' }))

    expect(await dialog.findByText(TAKEN)).toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: 'Cancel' }))
    expect(dialog.queryByRole('textbox', { name: 'New name for Meals' })).not.toBeInTheDocument()
  })

  it('turns a category off, and a turned-off one on', async () => {
    const { changed } = showDialog()

    const dialog = within(await open())
    await userEvent.click(await dialog.findByRole('button', { name: 'Turn off Tips' }))
    expect(await rowOf('Tips').findByText('Not in use')).toBeInTheDocument()
    expect(await bodyOf(changed.requests)).toEqual({ isActive: false })

    await userEvent.click(dialog.getByRole('button', { name: 'Turn on Porter' }))
    expect(await rowOf('Porter').findByRole('button', { name: 'Turn off Porter' })).toBeInTheDocument()
    expect(await bodyOf(changed.requests)).toEqual({ isActive: true })
  })
})
