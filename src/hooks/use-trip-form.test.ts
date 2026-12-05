import { act, waitFor } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { tripDefaults, type TripFormInput } from '@/lib/trip-form'
import { createTripHandler, NARAN_DESTINATION, NARAN_TRIP, updateTripHandler } from '@/test/handlers/admin-trips'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'

import { SLUG_TAKEN, useEditTripForm, useNewTripForm } from './use-trip-form'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

// The description is typed in the browser's text editor, which jsdom cannot drive; these tests fill the form directly.
const hunza: TripFormInput = {
  ...tripDefaults(),
  title: 'Hunza and Attabad Lake',
  categories: ['families'],
  durationDays: '5',
  basePrice: '38000',
  departureCities: ['Islamabad'],
  destinationIds: [NARAN_DESTINATION.id],
  description: 'Five days in **Hunza**.',
  cardNote: 'Custom groups of 10 or more',
}

describe('useNewTripForm, "Add trip" (spec M3-06 AC-3)', () => {
  it('sends the checked details once and hands back the new trip', async () => {
    const create = createTripHandler()
    server.use(create.handler)
    const onAdded = vi.fn()
    const view = renderHookWithQuery(() => useNewTripForm(onAdded))

    act(() => view.result.current.form.reset(hunza))
    await act(() => view.result.current.submit())

    await waitFor(() => expect(onAdded).toHaveBeenCalled())
    expect(onAdded.mock.calls[0]![0]).toMatchObject({ id: 'new-trip-id', title: 'Hunza and Attabad Lake' })
    expect(create.requests).toHaveLength(1)
    expect(await create.requests[0]!.json()).toEqual({
      title: 'Hunza and Attabad Lake',
      categories: ['families'],
      type: 'scheduled',
      durationDays: 5,
      basePrice: 38000,
      departureCities: ['Islamabad'],
      destinationIds: [NARAN_DESTINATION.id],
      description: 'Five days in **Hunza**.',
      cardNote: 'Custom groups of 10 or more',
      highlights: [],
      isPublished: false,
      isFeatured: false,
      isPricePublic: false,
      sortOrder: 0,
    })
  })

  it('puts a taken web address on its field, with no alert (Error behavior)', async () => {
    server.use(createTripHandler(() => apiError(409, 'Slug already in use')).handler)
    const view = renderHookWithQuery(() => useNewTripForm(vi.fn()))

    act(() => view.result.current.form.reset({ ...hunza, slug: 'hunza-attabad-lake' }))
    await act(() => view.result.current.submit())

    await waitFor(() => expect(view.result.current.form.getFieldState('slug').error?.message).toBe(SLUG_TAKEN))
    expect(SLUG_TAKEN).toBe('This web address is already used by another trip')
    expect(view.result.current.failure).toBeNull()
  })

  it('puts the other API field errors under their fields', async () => {
    server.use(
      createTripHandler(() => apiError(400, 'Invalid', [{ field: 'destinationIds', message: 'Destination not found' }]))
        .handler,
    )
    const view = renderHookWithQuery(() => useNewTripForm(vi.fn()))

    act(() => view.result.current.form.reset(hunza))
    await act(() => view.result.current.submit())

    await waitFor(() =>
      expect(view.result.current.form.getFieldState('destinationIds').error?.message).toBe('Destination not found'),
    )
    expect(view.result.current.failure).toBeNull()
  })
})

describe('useEditTripForm, "Edit details" (spec M3-06 AC-5)', () => {
  it('knows when something changed and sends only the changed fields, a cleared text as null', async () => {
    const update = updateTripHandler()
    server.use(update.handler)
    const onSaved = vi.fn()
    const view = renderHookWithQuery(() => useEditTripForm(NARAN_TRIP, onSaved))

    expect(view.result.current.hasChanges).toBe(false)
    act(() => view.result.current.form.setValue('cardNote', ''))
    act(() => view.result.current.form.setValue('basePrice', '17,000'))
    expect(view.result.current.hasChanges).toBe(true)
    await act(() => view.result.current.submit())

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(await update.requests[0]!.json()).toEqual({ basePrice: 17000, cardNote: null })
  })
})
