'use client'

import { useCreateHotel, useSaveRate, useSaveRoomType, useUpdateHotel } from '@/hooks/use-hotels'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { ApiError } from '@/lib/api'
import {
  createHotelBody,
  hotelChanges,
  hotelDefaults,
  hotelFieldOf,
  type HotelFormInput,
  type HotelFormValues,
  hotelSchema,
  rateBody,
  rateDefaults,
  type RateFormValues,
  rateSchema,
  roomTypeDefaults,
  type RoomTypeFormInput,
  roomTypeSchema,
} from '@/lib/hotel-form'
import type { HotelDetail, HotelRate, RoomType } from '@/lib/hotels'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type UseFormReturn, useWatch } from 'react-hook-form'

export type HotelForm = UseFormReturn<HotelFormInput, unknown, HotelFormValues>

/** Puts each API field error under its field (spec M3-04 Error behavior). */
function showFieldErrors(form: HotelForm, error: unknown) {
  if (!(error instanceof ApiError)) return
  for (const [apiField, message] of Object.entries(error.fieldErrors)) {
    const field = hotelFieldOf(apiField)
    if (field) form.setError(field, { message })
  }
}

/** A failure line for the form's alert, unless every problem already shows under a field. */
const alertOf = (error: unknown) => {
  if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) return null
  return vendorFailureOf(error)
}

const useHotelForm = (defaultValues: HotelFormInput): HotelForm =>
  useForm<HotelFormInput, unknown, HotelFormValues>({ resolver: zodResolver(hotelSchema), defaultValues })

/** "Add hotel" (spec M3-04 AC-3): checked before sending, sent once; `onAdded` gets the new hotel. */
export function useNewHotelForm(onAdded: (hotel: HotelDetail) => void) {
  const create = useCreateHotel()
  const form = useHotelForm(hotelDefaults())

  const submit = form.handleSubmit((values) => {
    if (create.isPending) return
    create.mutate(createHotelBody(values), { onSuccess: onAdded, onError: (error) => showFieldErrors(form, error) })
  })
  return { form, submit, isPending: create.isPending, failure: alertOf(create.error) }
}

/** "Edit details" (spec M3-04 AC-4): sends only the changed fields once; `onSaved` gets the hotel as answered. */
export function useEditHotelForm(hotel: HotelDetail, onSaved: (hotel: HotelDetail) => void) {
  const update = useUpdateHotel(hotel.id)
  const saved = hotelDefaults(hotel) as HotelFormValues
  const form = useHotelForm(saved)
  const current = useWatch({ control: form.control }) as HotelFormValues
  const hasChanges = Object.keys(hotelChanges(saved, { ...saved, ...current })).length > 0

  const submit = form.handleSubmit((values) => {
    const body = hotelChanges(saved, values)
    if (update.isPending || Object.keys(body).length === 0) return
    update.mutate(body, { onSuccess: onSaved, onError: (error) => showFieldErrors(form, error) })
  })
  return { form, submit, hasChanges, isPending: update.isPending, failure: alertOf(update.error) }
}

const isConflict = (error: unknown) => error instanceof ApiError && error.status === 409

/**
 * "Add room type" or "Rename or change guests" (spec M3-04 AC-7). A 409 is the name the hotel already uses, shown
 * under the name; any other failure keeps the dialog open with the API's message.
 */
export function useRoomTypeForm(hotelId: string, roomType: RoomType | undefined, onSaved: (saved: RoomType) => void) {
  const save = useSaveRoomType(hotelId)
  const form = useForm<RoomTypeFormInput, unknown, { name: string; capacity: number }>({
    resolver: zodResolver(roomTypeSchema),
    defaultValues: roomTypeDefaults(roomType),
  })

  const submit = form.handleSubmit((body) => {
    if (save.isPending) return
    save.mutate(
      { roomTypeId: roomType?.id, body },
      {
        onSuccess: onSaved,
        onError: (error) => {
          if (!isConflict(error)) return
          const message = `This hotel already has a room type called ${body.name}`
          form.setError('name', { message }, { shouldFocus: true })
        },
      },
    )
  })
  const failure = isConflict(save.error) ? null : vendorFailureOf(save.error)
  return { form, submit, isPending: save.isPending, failure }
}

export const RATE_CLASH = 'Another rate already covers these dates. Only one rate can have no dates.'

type RateFormOptions = {
  hotelId: string
  roomTypeId: string
  rate: HotelRate | undefined
  /** The super admin sees and sends the cost price (decision 30). */
  showCost: boolean
  onSaved: (saved: HotelRate) => void
}

/** "Add rate" or a rate's Edit (spec M3-04 AC-8); a 409 is a clash with another rate's dates. */
export function useRateForm({ hotelId, roomTypeId, rate, showCost, onSaved }: RateFormOptions) {
  const save = useSaveRate(hotelId)
  const form = useForm<RateFormValues>({ resolver: zodResolver(rateSchema), defaultValues: rateDefaults(rate) })

  const submit = form.handleSubmit((values) => {
    if (save.isPending) return
    save.mutate({ roomTypeId, rateId: rate?.id, body: rateBody(values, showCost) }, { onSuccess: onSaved })
  })
  const failure = isConflict(save.error) ? RATE_CLASH : vendorFailureOf(save.error)
  return { form, submit, isPending: save.isPending, failure }
}
