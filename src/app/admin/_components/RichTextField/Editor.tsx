'use client'

import { EditorContent, useEditor } from '@tiptap/react'
import { useEffect, useRef } from 'react'

import type { FieldControlProps } from '@/app/_components/shared/form/FieldFrame'
import type { PhotoKind } from '@/hooks/use-photo-uploads'
import { useTextPhotos } from '@/hooks/use-text-photos'

import { EXTENSIONS, transformPastedHTML } from './extensions'
import { PhotoStatus } from './PhotoTool'
import Toolbar from './Toolbar'

export type EditorProps = {
  label: string
  value: string
  onChange: (html: string) => void
  control: FieldControlProps
  photoKind: PhotoKind
}

const CONTENT_CLASS =
  'rich-text max-h-viewport-md min-h-48 overflow-y-auto rounded-b-md px-3.5 py-3 text-base text-foreground outline-none'

/** The editable area reads like any other field: the label as its name, and the frame's ARIA wiring. */
const attributesFor = (label: string, control: FieldControlProps) => {
  const attributes: Record<string, string> = {
    id: control.id,
    role: 'textbox',
    'aria-multiline': 'true',
    'aria-label': label,
    class: CONTENT_CLASS,
  }
  for (const name of ['aria-describedby', 'aria-invalid', 'aria-required'] as const) {
    const value = control[name]
    if (value) attributes[name] = String(value)
  }
  return attributes
}

/**
 * The Tiptap editor (spec M7-15): browser only, loaded by RichTextField when the form opens. It hands back HTML that
 * the API cleans on save (API M7-11); an empty text hands back ''.
 */
const Editor = ({ label, value, onChange, control, photoKind }: EditorProps) => {
  const changed = useRef(onChange)
  useEffect(() => {
    changed.current = onChange
  })

  const editor = useEditor({
    extensions: EXTENSIONS,
    content: value,
    immediatelyRender: true,
    editorProps: { attributes: attributesFor(label, control), transformPastedHTML },
    onUpdate: ({ editor: current }) => changed.current(current.isEmpty ? '' : current.getHTML()),
  })
  const photos = useTextPhotos(editor, photoKind)

  const wiring = JSON.stringify(attributesFor(label, control))
  useEffect(() => {
    editor.setOptions({
      editorProps: { attributes: JSON.parse(wiring) as Record<string, string>, transformPastedHTML },
    })
  }, [editor, wiring])

  return (
    <div className="rounded-md border border-input bg-background transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/35 has-aria-invalid:border-destructive">
      <Toolbar editor={editor} label={label} photos={photos} />
      <PhotoStatus photos={photos} />
      <EditorContent editor={editor} />
    </div>
  )
}

export default Editor
