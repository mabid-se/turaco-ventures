import { z } from 'zod'

/**
 * Rich text (spec M7-15): the long description fields hold HTML that the API cleans on every save (API M7-11). These
 * helpers count it, check it in forms, and prepare it for showing. The class names below are the only ones the API
 * keeps; writing them out here also makes Tailwind build them.
 */

/** Photos inside one text (API M7-11 AC-3). */
export const MAX_TEXT_PHOTOS = 10

/** A brand color: its name in the menu, the class the API keeps (none for the default), and its dot in the menu. */
type Swatch = { name: string; className: string | null; dot: string }

/** Text colors readable on a card in light and dark (API M7-11 AC-4). */
export const TEXT_COLORS: Swatch[] = [
  { name: 'Default', className: null, dot: 'bg-foreground' },
  { name: 'Ocean', className: 'text-info', dot: 'bg-info' },
  { name: 'Pine', className: 'text-success', dot: 'bg-success' },
  { name: 'Chilli', className: 'text-destructive', dot: 'bg-destructive' },
  { name: 'Muted', className: 'text-muted-foreground', dot: 'bg-muted-foreground' },
]

/** Highlights keep the ink text (API M7-11 AC-4). */
export const HIGHLIGHTS: Swatch[] = [
  { name: 'None', className: null, dot: 'bg-card' },
  { name: 'Amber', className: 'bg-primary/30', dot: 'bg-primary/30' },
  { name: 'Pine', className: 'bg-success/20', dot: 'bg-success/20' },
  { name: 'Ocean', className: 'bg-info/20', dot: 'bg-info/20' },
  { name: 'Glacier', className: 'bg-accent', dot: 'bg-accent' },
]

export const ALIGNMENTS = ['left', 'center', 'right', 'justify'] as const
export type Alignment = (typeof ALIGNMENTS)[number]

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
}

const decode = (text: string) => text.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity] ?? entity)

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** The text a reader sees, without tags (the API's count, M7-11 AC-5). */
const readableText = (html: string) => decode(html.replace(/<[^>]*>/g, ''))

/** How many characters a reader sees: the field's limit counts these (AC-7). */
export const readableLength = (html: string): number => readableText(html).length

/** How many photos the text holds (AC-5). */
export const countImages = (html: string): number => (html.match(/<img\b/gi) ?? []).length

/** One line of plain text from saved HTML, for a card (the vehicle card shows the description this way). */
export const plainText = (html: string): string =>
  decode(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/\s([.,;:!?])/g, '$1')
    .trim()

/** A value saved as HTML (the API's rule); anything else is old plain text. */
const isHtml = (value: string) => /^\s*<(p|h[1-6]|ul|ol|blockquote|table|hr|img)\b/i.test(value)

const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `<p>${escape(part)}</p>`)
    .join('')

/**
 * Saved HTML made ready to show (AC-8): photos load lazily, tables sit in a frame that scrolls sideways, links open in
 * a new tab. Old plain text, saved before the conversion ran, shows as escaped paragraphs (AC-9).
 */
export function prepareRichText(value: string): string {
  if (!isHtml(value)) return paragraphs(value)
  return value
    .replace(/<img\b(?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async"')
    .replace(/<a\b(?![^>]*\btarget=)/g, '<a target="_blank" rel="noopener noreferrer"')
    .replace(/<table\b/g, '<div class="rich-table"><table')
    .replace(/<\/table>/g, '</table></div>')
}

type Limits = { max: number; required: string; tooLong: string }

/** A form rule for a rich text field: text or a photo is needed, and the readable text fits the limit (AC-7). */
export const richTextSchema = ({ max, required, tooLong }: Limits) =>
  z
    .string()
    .refine((html) => readableText(html).trim().length > 0 || countImages(html) > 0, required)
    .refine((html) => readableLength(html) <= max, tooLong)
