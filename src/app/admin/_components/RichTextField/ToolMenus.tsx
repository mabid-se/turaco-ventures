import type { Editor } from '@tiptap/react'
import { Baseline, ChevronDown, Highlighter, Minus, Plus, Table, Trash, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import { HIGHLIGHTS, TEXT_COLORS } from '@/lib/rich-text'
import { cn } from '@/lib/utils'

import { HIGHLIGHT_MARK, TEXT_COLOR_MARK } from './extensions'

export const ITEM = 'min-h-11 gap-3 px-3'

type MenuProps = { name: string; trigger: ReactNode; width: string; disabled?: boolean; children: ReactNode }

/** A toolbar button that opens a menu; the menu portals out, so it opens above a dialog too (AC-2). */
export const ToolMenu = ({ name, trigger, width, disabled, children }: MenuProps) => (
  <DropdownMenu modal={false}>
    <DropdownMenuTrigger asChild>
      <Button
        type="button"
        variant="ghost"
        title={name}
        aria-label={name}
        disabled={disabled}
        className="gap-0.5 px-1.5 aria-expanded:bg-accent"
      >
        {trigger}
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent aria-label={name} className={width} onCloseAutoFocus={(event) => event.preventDefault()}>
      {children}
    </DropdownMenuContent>
  </DropdownMenu>
)

export type TextStyle = 'paragraph' | 'heading' | 'subheading'

const STYLES: { value: TextStyle; label: string; className: string }[] = [
  { value: 'paragraph', label: 'Paragraph', className: 'text-base' },
  { value: 'heading', label: 'Heading', className: 'text-xl font-semibold' },
  { value: 'subheading', label: 'Subheading', className: 'text-lg font-semibold' },
]

const applyStyle = (editor: Editor, style: string) => {
  const chain = editor.chain().focus()
  if (style === 'heading') return chain.setHeading({ level: 2 }).run()
  if (style === 'subheading') return chain.setHeading({ level: 3 }).run()
  return chain.setParagraph().run()
}

/** Paragraph, Heading or Subheading (AC-1, AC-2). */
export const StyleMenu = ({ editor, current }: { editor: Editor; current: TextStyle }) => (
  <ToolMenu
    name="Text style"
    width="w-56"
    trigger={<span className="px-1 text-sm font-semibold">{STYLES.find((item) => item.value === current)?.label}</span>}
  >
    <DropdownMenuRadioGroup value={current} onValueChange={(value) => applyStyle(editor, value)}>
      {STYLES.map((item) => (
        <DropdownMenuRadioItem key={item.value} value={item.value} className={cn(ITEM, item.className)}>
          {item.label}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  </ToolMenu>
)

type SwatchMenuProps = { editor: Editor; kind: 'color' | 'highlight'; value: string | null }

const SWATCHES = {
  color: { name: 'Text color', icon: Baseline, mark: TEXT_COLOR_MARK, list: TEXT_COLORS },
  highlight: { name: 'Highlight', icon: Highlighter, mark: HIGHLIGHT_MARK, list: HIGHLIGHTS },
}

/** The brand colors by name, no free picker (AC-3). */
export const SwatchMenu = ({ editor, kind, value }: SwatchMenuProps) => {
  const { name, icon: Icon, mark, list } = SWATCHES[kind]
  const apply = (className: string) => {
    const chain = editor.chain().focus()
    if (className === '') return chain.unsetMark(mark).run()
    return chain.setMark(mark, { className }).run()
  }
  return (
    <ToolMenu name={name} width="w-48" trigger={<Icon aria-hidden="true" />}>
      <DropdownMenuRadioGroup value={value ?? ''} onValueChange={apply}>
        {list.map((swatch) => (
          <DropdownMenuRadioItem key={swatch.name} value={swatch.className ?? ''} className={ITEM}>
            <span className={cn('size-5 shrink-0 rounded-full border', swatch.dot)} aria-hidden="true" />
            {swatch.name}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </ToolMenu>
  )
}

type TableAction = { label: string; icon: LucideIcon; run: (editor: Editor) => boolean; variant?: 'destructive' }

const ROW_AND_COLUMN: TableAction[] = [
  { label: 'Add a row above', icon: Plus, run: (editor) => editor.chain().focus().addRowBefore().run() },
  { label: 'Add a row below', icon: Plus, run: (editor) => editor.chain().focus().addRowAfter().run() },
  { label: 'Add a column left', icon: Plus, run: (editor) => editor.chain().focus().addColumnBefore().run() },
  { label: 'Add a column right', icon: Plus, run: (editor) => editor.chain().focus().addColumnAfter().run() },
]
const DELETES: TableAction[] = [
  {
    label: 'Delete this row',
    icon: Minus,
    run: (editor) => editor.chain().focus().deleteRow().run(),
    variant: 'destructive',
  },
  {
    label: 'Delete this column',
    icon: Minus,
    run: (editor) => editor.chain().focus().deleteColumn().run(),
    variant: 'destructive',
  },
  {
    label: 'Delete the table',
    icon: Trash,
    run: (editor) => editor.chain().focus().deleteTable().run(),
    variant: 'destructive',
  },
]

const insertTable = (editor: Editor) =>
  editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()

/** Insert a 3 by 3 table, then add or remove rows and columns, or delete it (AC-4). */
export const TableMenu = ({ editor, inTable }: { editor: Editor; inTable: boolean }) => {
  const item = ({ label, icon: Icon, run, variant }: TableAction) => (
    <DropdownMenuItem key={label} disabled={!inTable} variant={variant} className={ITEM} onSelect={() => run(editor)}>
      <Icon aria-hidden="true" />
      {label}
    </DropdownMenuItem>
  )
  return (
    <ToolMenu name="Table" width="w-60" trigger={<Table aria-hidden="true" />}>
      <DropdownMenuItem className={ITEM} onSelect={() => insertTable(editor)}>
        <Table aria-hidden="true" />
        Insert a table (3 by 3)
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      {ROW_AND_COLUMN.map(item)}
      <DropdownMenuSeparator />
      {DELETES.map(item)}
    </ToolMenu>
  )
}
