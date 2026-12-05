import { act, waitFor } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { vehicleDefaults } from '@/lib/vehicles'
import { createVehicleHandler, KARIM_PRADO_VENDOR, PRADO, updateVehicleHandler } from '@/test/handlers/admin-vehicles'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'

import { useEditVehicleForm, useNewVehicleForm } from './use-vehicle-form'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

// The description is typed in the browser's text editor, which jsdom cannot drive; these tests fill the form directly.
const hiace = {
  ...vehicleDefaults(),
  name: 'Toyota Hiace',
  type: 'van',
  capacity: '14',
  description: 'A van for **groups**.',
  features: ['Air conditioning'],
  vendorId: KARIM_PRADO_VENDOR.id,
}

describe('useNewVehicleForm, "Add vehicle" (spec M3-05 AC-3)', () => {
  it('sends the checked details once and hands back the new vehicle', async () => {
    const create = createVehicleHandler()
    server.use(create.handler)
    const onAdded = vi.fn()
    const view = renderHookWithQuery(() => useNewVehicleForm(onAdded))

    act(() => view.result.current.form.reset(hiace))
    await act(() => view.result.current.submit())

    await waitFor(() => expect(onAdded).toHaveBeenCalled())
    expect(onAdded.mock.calls[0]![0]).toMatchObject({ id: 'new-vehicle-id', name: 'Toyota Hiace' })
    expect(create.requests).toHaveLength(1)
    expect(await create.requests[0]!.json()).toEqual({
      name: 'Toyota Hiace',
      type: 'van',
      capacity: 14,
      description: 'A van for **groups**.',
      features: ['Air conditioning'],
      vendorId: KARIM_PRADO_VENDOR.id,
      isPublished: false,
      isPricePublic: false,
    })
  })

  it('puts the API field errors under their fields, with no alert', async () => {
    server.use(
      createVehicleHandler(() =>
        apiError(400, 'Invalid', [{ field: 'vendorId', message: 'Pick a vendor with the Transport type' }]),
      ).handler,
    )
    const view = renderHookWithQuery(() => useNewVehicleForm(vi.fn()))

    act(() => view.result.current.form.reset(hiace))
    await act(() => view.result.current.submit())

    await waitFor(() =>
      expect(view.result.current.form.getFieldState('vendorId').error?.message).toBe(
        'Pick a vendor with the Transport type',
      ),
    )
    expect(view.result.current.failure).toBeNull()
  })
})

describe('useEditVehicleForm, "Edit details" (spec M3-05 AC-4)', () => {
  it('knows when something changed and sends only the changed fields', async () => {
    const update = updateVehicleHandler()
    server.use(update.handler)
    const onSaved = vi.fn()
    const view = renderHookWithQuery(() => useEditVehicleForm(PRADO, onSaved))

    expect(view.result.current.hasChanges).toBe(false)
    act(() => view.result.current.form.setValue('description', '## Getting there\n\nBy road.'))
    expect(view.result.current.hasChanges).toBe(true)
    await act(() => view.result.current.submit())

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(await update.requests[0]!.json()).toEqual({ description: '## Getting there\n\nBy road.' })
  })
})
