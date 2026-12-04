'use client'

import '@mdxeditor/editor/style.css'

import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  CreateLink,
  headingsPlugin,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  ListsToggle,
  markdownShortcutPlugin,
  MDXEditor,
  quotePlugin,
  Separator,
  toolbarPlugin,
  UndoRedo,
} from '@mdxeditor/editor'
import { useEffect, useRef } from 'react'

import type { FieldControlProps } from '@/app/_components/shared/form/FieldFrame'

export type MarkdownEditorProps = {
  label: string
  value: string
  onChange: (markdown: string) => void
  control: FieldControlProps
}

const Toolbar = () => (
  <>
    <UndoRedo />
    <Separator />
    <BlockTypeSelect />
    <BoldItalicUnderlineToggles options={['Bold', 'Italic']} />
    <Separator />
    <ListsToggle options={['bullet', 'number']} />
    <CreateLink />
  </>
)

const EDITABLE_LABEL_KEY = 'contentArea.editableMarkdown'
/** The editor's own English texts, with their `{{name}}` blanks filled in. */
const fillIn = (text: string, values: Record<string, unknown> = {}) =>
  Object.entries(values).reduce((filled, [name, value]) => filled.replaceAll(`{{${name}}}`, String(value)), text)

const PLUGINS = [
  headingsPlugin({ allowedHeadingLevels: [2, 3] }),
  listsPlugin(),
  quotePlugin(),
  linkPlugin(),
  linkDialogPlugin(),
  markdownShortcutPlugin(),
  toolbarPlugin({ toolbarContents: Toolbar }),
]

/**
 * MDXEditor with headings, bold, italic, lists and links (spec M3-03 AC-7, Q1 C); browser only, loaded by
 * MarkdownField. The editable area takes the field's label and ARIA wiring, so it reads like any other field.
 */
const MarkdownEditor = ({ label, value, onChange, control }: MarkdownEditorProps) => {
  const frame = useRef<HTMLDivElement>(null)

  const wiring = JSON.stringify(control)

  // The editable area mounts after the editor has started, so the wiring goes on once it appears.
  useEffect(() => {
    const root = frame.current
    if (!root) return
    const { id, ...aria } = JSON.parse(wiring) as FieldControlProps
    const wire = () => {
      const editable = root.querySelector('[contenteditable]')
      if (!editable) return
      editable.id = id
      for (const name of ['aria-describedby', 'aria-invalid', 'aria-required'] as const) {
        const value = aria[name]
        if (value) editable.setAttribute(name, String(value))
        else editable.removeAttribute(name)
      }
    }
    wire()
    const watcher = new MutationObserver(wire)
    watcher.observe(root, { childList: true, subtree: true })
    return () => watcher.disconnect()
  }, [wiring])

  return (
    <div
      ref={frame}
      className="overflow-hidden rounded-md border border-input bg-background focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive"
    >
      <MDXEditor
        markdown={value}
        onChange={(markdown, initial) => {
          if (!initial) onChange(markdown)
        }}
        plugins={PLUGINS}
        translation={(key, fallback, values) => (key === EDITABLE_LABEL_KEY ? label : fillIn(fallback, values))}
        contentEditableClassName="rich-text min-h-48 px-3 py-2 text-base text-foreground"
      />
    </div>
  )
}

export default MarkdownEditor
