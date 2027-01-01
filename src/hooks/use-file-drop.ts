'use client'

import { useEffect, useEffectEvent, useState } from 'react'

const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false

/**
 * Files dropped anywhere on the page (spec M9-04 AC-3): true while files are dragged over it. A drop never opens the
 * file in the browser, also when `isOn` is false.
 */
export function useFileDrop(onFiles: (files: File[]) => void, isOn: boolean) {
  const [isDragging, setDragging] = useState(false)
  const enter = useEffectEvent(() => isOn && setDragging(true))
  const drop = useEffectEvent((files: File[]) => isOn && onFiles(files))

  useEffect(() => {
    const over = (event: DragEvent) => {
      if (!hasFiles(event)) return
      event.preventDefault()
      enter()
    }
    const leave = (event: DragEvent) => {
      // Moving between two elements of the page also fires this, with the next element as the related target.
      if (event.relatedTarget === null) setDragging(false)
    }
    const dropped = (event: DragEvent) => {
      setDragging(false)
      // A place of its own, such as a photo list, already took the files.
      if (!hasFiles(event) || event.defaultPrevented) return
      event.preventDefault()
      drop(Array.from(event.dataTransfer?.files ?? []))
    }
    window.addEventListener('dragenter', over)
    window.addEventListener('dragover', over)
    window.addEventListener('dragleave', leave)
    window.addEventListener('drop', dropped)
    return () => {
      window.removeEventListener('dragenter', over)
      window.removeEventListener('dragover', over)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('drop', dropped)
    }
  }, [])

  return isDragging
}
