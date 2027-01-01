'use client'

import { Button } from '@/app/_components/ui/button'
import { Images } from 'lucide-react'

import { type PickerRequest, useGalleryPicker } from './PickerHost'

export type GalleryButtonProps = PickerRequest

/** "Choose from gallery" beside an upload button (spec M9-04 AC-9); nothing for a role without the gallery. */
const GalleryButton = (request: GalleryButtonProps) => {
  const openPicker = useGalleryPicker()
  if (!openPicker) return null
  return (
    <Button type="button" variant="outline" onClick={() => openPicker(request)}>
      <Images aria-hidden="true" />
      Choose from gallery
    </Button>
  )
}

export default GalleryButton
