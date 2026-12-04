import { act, waitFor } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { destinationDefaults } from '@/lib/destination-form'
import { createDestinationHandler, NARAN, updateDestinationHandler } from '@/test/handlers/admin-destinations'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'

import { SLUG_TAKEN, useEditDestinationForm, useNewDestinationForm } from './use-destination-form'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

// The description is typed in the browser's text editor, which jsdom cannot drive; these tests fill the form directly.
const kumrat = {
  ...destinationDefaults(),
  name: 'Kumrat Valley',
  region: 'khyber_pakhtunkhwa' as const,
  summary: 'Forests and the Kumrat river.',
  description: '**Quiet** valley.',
  seasonMonths: [...NARAN.seasonMonths],
}

describe('useNewDestinationForm, "Add destination" (spec M3-03 AC-4)', () => {
  it('sends the checked details once and hands back the new destination', async () => {
    const create = createDestinationHandler()
    server.use(create.handler)
    const onAdded = vi.fn()
    const view = renderHookWithQuery(() => useNewDestinationForm(onAdded))

    act(() => view.result.current.form.reset(kumrat))
    await act(() => view.result.current.submit())

    await waitFor(() => expect(onAdded).toHaveBeenCalled())
    expect(onAdded.mock.calls[0]![0]).toMatchObject({ id: 'new-destination-id', name: 'Kumrat Valley' })
    expect(create.requests).toHaveLength(1)
    expect(await create.requests[0]!.json()).toMatchObject({ name: 'Kumrat Valley', description: '**Quiet** valley.' })
  })

  it('puts "web address taken" on the field for a 409, with no alert', async () => {
    const create = createDestinationHandler(() => apiError(409, 'Slug already exists'))
    server.use(create.handler)
    const view = renderHookWithQuery(() => useNewDestinationForm(vi.fn()))

    act(() => view.result.current.form.reset({ ...kumrat, slug: 'naran-kaghan' }))
    await act(() => view.result.current.submit())

    await waitFor(() => expect(view.result.current.form.getFieldState('slug').error?.message).toBe(SLUG_TAKEN))
    expect(view.result.current.failure).toBeNull()
  })
})

describe('useEditDestinationForm, "Edit details" (spec M3-03 AC-5)', () => {
  it('knows when something changed and sends only the changed fields', async () => {
    const update = updateDestinationHandler()
    server.use(update.handler)
    const onSaved = vi.fn()
    const view = renderHookWithQuery(() => useEditDestinationForm(NARAN, onSaved))

    expect(view.result.current.hasChanges).toBe(false)
    act(() => view.result.current.form.setValue('description', '## Getting there\n\nBy road.'))
    expect(view.result.current.hasChanges).toBe(true)
    await act(() => view.result.current.submit())

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(await update.requests[0]!.json()).toEqual({ description: '## Getting there\n\nBy road.' })
  })
})
