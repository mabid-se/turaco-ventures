import { type Editor, useEditorState } from '@tiptap/react'
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  type LucideIcon,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
  Underline,
  Undo2,
} from 'lucide-react'

import type { TextPhotos } from '@/hooks/use-text-photos'
import type { Alignment } from '@/lib/rich-text'

import { HIGHLIGHT_MARK, TEXT_COLOR_MARK } from './extensions'
import LinkTool from './LinkTool'
import PhotoTool from './PhotoTool'
import ToolButton, { ToolDivider } from './ToolButton'
import { StyleMenu, SwatchMenu, TableMenu, type TextStyle } from './ToolMenus'

type Toggle = { name: string; icon: LucideIcon; active: string; run: (editor: Editor) => boolean }

const MARKS: Toggle[] = [
  { name: 'Bold', icon: Bold, active: 'bold', run: (editor) => editor.chain().focus().toggleBold().run() },
  { name: 'Italic', icon: Italic, active: 'italic', run: (editor) => editor.chain().focus().toggleItalic().run() },
  {
    name: 'Underline',
    icon: Underline,
    active: 'underline',
    run: (editor) => editor.chain().focus().toggleUnderline().run(),
  },
  {
    name: 'Strikethrough',
    icon: Strikethrough,
    active: 'strike',
    run: (editor) => editor.chain().focus().toggleStrike().run(),
  },
]

const BLOCKS: Toggle[] = [
  {
    name: 'Bulleted list',
    icon: List,
    active: 'bulletList',
    run: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    name: 'Numbered list',
    icon: ListOrdered,
    active: 'orderedList',
    run: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    name: 'Quote',
    icon: Quote,
    active: 'blockquote',
    run: (editor) => editor.chain().focus().toggleBlockquote().run(),
  },
]

const ALIGN_TOOLS: { name: string; icon: LucideIcon; align: Alignment }[] = [
  { name: 'Align left', icon: TextAlignStart, align: 'left' },
  { name: 'Align center', icon: TextAlignCenter, align: 'center' },
  { name: 'Align right', icon: TextAlignEnd, align: 'right' },
  { name: 'Justify', icon: TextAlignJustify, align: 'justify' },
]

const align = (editor: Editor, value: Alignment) => {
  const textAlign = value === 'left' ? null : value
  return editor
    .chain()
    .focus()
    .updateAttributes('paragraph', { textAlign })
    .updateAttributes('heading', { textAlign })
    .run()
}

const styleOf = (editor: Editor): TextStyle => {
  if (editor.isActive('heading', { level: 2 })) return 'heading'
  if (editor.isActive('heading', { level: 3 })) return 'subheading'
  return 'paragraph'
}

/** What the toolbar shows as on, read again after each change (AC-10). */
const readState = ({ editor }: { editor: Editor }) => ({
  active: Object.fromEntries([...MARKS, ...BLOCKS].map((tool) => [tool.active, editor.isActive(tool.active)])),
  style: styleOf(editor),
  align: (editor.getAttributes('paragraph').textAlign ?? editor.getAttributes('heading').textAlign ?? 'left') as string,
  color: (editor.getAttributes(TEXT_COLOR_MARK).className ?? null) as string | null,
  highlight: (editor.getAttributes(HIGHLIGHT_MARK).className ?? null) as string | null,
  href: (editor.getAttributes('link').href ?? '') as string,
  inTable: editor.can().deleteTable(),
  canUndo: editor.can().undo(),
  canRedo: editor.can().redo(),
})

type ToolbarProps = { editor: Editor; label: string; photos: TextPhotos }

/** Every tool of the mockup `m7-15`, in its order (AC-1); each has a name, a tooltip and works by keyboard (AC-10). */
const Toolbar = ({ editor, label, photos }: ToolbarProps) => {
  const state = useEditorState({ editor, selector: readState })
  const toggle = (tool: Toggle) => (
    <ToolButton
      key={tool.name}
      name={tool.name}
      icon={tool.icon}
      pressed={Boolean(state.active[tool.active])}
      onClick={() => tool.run(editor)}
    />
  )

  return (
    <div
      role="toolbar"
      aria-label={`${label} formatting`}
      className="flex flex-wrap items-center gap-0.5 rounded-t-md border-b bg-muted px-1 py-1"
    >
      <ToolButton
        name="Undo"
        icon={Undo2}
        disabled={!state.canUndo}
        onClick={() => editor.chain().focus().undo().run()}
      />
      <ToolButton
        name="Redo"
        icon={Redo2}
        disabled={!state.canRedo}
        onClick={() => editor.chain().focus().redo().run()}
      />
      <ToolDivider />
      <StyleMenu editor={editor} current={state.style} />
      <ToolDivider />
      {MARKS.map(toggle)}
      <SwatchMenu editor={editor} kind="color" value={state.color} />
      <SwatchMenu editor={editor} kind="highlight" value={state.highlight} />
      <ToolDivider />
      {ALIGN_TOOLS.map((tool) => (
        <ToolButton
          key={tool.name}
          name={tool.name}
          icon={tool.icon}
          pressed={state.align === tool.align}
          onClick={() => align(editor, tool.align)}
        />
      ))}
      <ToolDivider />
      {BLOCKS.map(toggle)}
      <ToolButton name="Divider" icon={Minus} onClick={() => editor.chain().focus().setHorizontalRule().run()} />
      <ToolDivider />
      <LinkTool editor={editor} href={state.href} />
      <TableMenu editor={editor} inTable={state.inTable} />
      <PhotoTool photos={photos} label={label} />
    </div>
  )
}

export default Toolbar
