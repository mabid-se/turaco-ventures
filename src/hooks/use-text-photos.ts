'use client'

import type { Editor } from '@tiptap/react'
import { useRef, useState } from 'react'

import { type PhotoKind, usePhotoUploads } from '@/hooks/use-photo-uploads'
import { checkPhotoFiles, type RejectedFile } from '@/lib/photos'
import { MAX_TEXT_PHOTOS, countImages } from '@/lib/rich-text'

/** A picked photo waiting for its short description, and where the cursor was. */
export type PendingPhoto = { name: string; preview: string; file: File; position: number }

/**
 * A photo inside the text (spec M7-15 AC-5): pick one, check it with the M3-01 rules and the 10-photo limit, describe
 * it, upload it with progress, then place it where the cursor was. One photo at a time, so each upload keeps its own
 * description.
 */
export function useTextPhotos(editor: Editor, kind: PhotoKind) {
  const [pending, setPending] = useState<PendingPhoto | null>(null)
  const [refused, setRefused] = useState<RejectedFile[]>([])
  const waiting = useRef<{ alt: string; position: number } | null>(null)

  const uploads = usePhotoUploads(kind, (url) => {
    const place = waiting.current
    waiting.current = null
    if (!place) return
    const position = Math.min(place.position, editor.state.doc.content.size)
    editor
      .chain()
      .focus()
      .insertContentAt(position, { type: 'image', attrs: { src: url, alt: place.alt } })
      .run()
  })

  const room = () => MAX_TEXT_PHOTOS - countImages(editor.getHTML())

  const close = () => {
    if (pending) URL.revokeObjectURL(pending.preview)
    setPending(null)
  }

  const pick = (file: File | undefined) => {
    if (!file) return
    const { accepted, rejected } = checkPhotoFiles([file], room(), MAX_TEXT_PHOTOS)
    setRefused(rejected)
    if (accepted.length === 0) return
    const position = editor.state.selection.from
    setPending({ name: file.name, preview: URL.createObjectURL(file), file, position })
  }

  const confirm = (alt: string) => {
    if (!pending) return
    waiting.current = { alt: alt.trim(), position: pending.position }
    uploads.add([pending.file], room(), MAX_TEXT_PHOTOS)
    close()
  }

  const cancel = (key: string) => {
    waiting.current = null
    uploads.cancel(key)
  }

  return {
    pending,
    refused: [...refused, ...uploads.rejected],
    uploads: uploads.uploads,
    notSetUp: uploads.notSetUp,
    problem: uploads.problem,
    isBusy: uploads.uploads.length > 0 || pending !== null,
    pick,
    confirm,
    close,
    cancel,
    retry: uploads.retry,
  }
}

export type TextPhotos = ReturnType<typeof useTextPhotos>
