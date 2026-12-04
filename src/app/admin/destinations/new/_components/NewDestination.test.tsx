import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import { createDestinationHandler } from '@/test/handlers/admin-destinations'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import NewDestination from './NewDestination'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)

// Sending a filled form is covered by use-destination-form.test.ts: jsdom cannot type into the text editor.
// The text editor is a large package. Loading it once here, with room for a busy machine, keeps that first load out
// of each test's 5 second limit.
beforeAll(() => import('@/app/_components/shared/form/MarkdownEditor'), 30_000)

describe('NewDestination, "Add destination" (spec M3-03 AC-4)', () => {
  it('shows Details only, with the mockup line and nothing saved yet', async () => {
    renderWithQuery(<NewDestination />)

    expect(screen.getByRole('heading', { level: 1, name: 'Add destination' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Save the details first. Photos and attractions open after that. A new destination stays a draft until you publish it.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Details' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Photos' })).not.toBeInTheDocument()
    expect(await screen.findByRole('textbox', { name: 'Description' })).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Published' })).not.toBeChecked()
  })

  it('shows every missing field and sends nothing', async () => {
    const create = createDestinationHandler()
    server.use(create.handler)
    renderWithQuery(<NewDestination />)

    await userEvent.click(screen.getByRole('button', { name: 'Add destination' }))

    const details = within(screen.getByRole('region', { name: 'Details' }))
    for (const message of [
      "Enter the destination's name",
      'Choose a region',
      'Enter a short summary',
      'Enter the description',
      'Mark at least one best month',
    ]) {
      expect(await details.findByText(message)).toBeInTheDocument()
    }
    expect(create.requests).toHaveLength(0)
  })
})
