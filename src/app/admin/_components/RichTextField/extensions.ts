import Image from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import { Extension, Mark } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'

import { ALIGNMENTS, HIGHLIGHTS, TEXT_COLORS } from '@/lib/rich-text'

/*
  The editor's building blocks (spec M7-15). Colors, highlights and alignment are written as the class names the API
  keeps (API M7-11 AC-4), never as inline styles, which the API removes. Anything pasted with other colors, fonts or
  sizes matches none of these, so it is dropped (AC-6).
*/

const classesOf = (swatches: typeof TEXT_COLORS) => swatches.flatMap(({ className }) => (className ? [className] : []))

/** A mark whose only attribute is one class from an allowed list: `<span class="text-info">`. */
const classMark = (name: string, tag: 'span' | 'mark', classes: string[]) =>
  Mark.create({
    name,
    addAttributes() {
      return {
        className: {
          default: null,
          parseHTML: (element) => classes.find((className) => element.classList.contains(className)) ?? null,
          renderHTML: (attributes) => ({ class: attributes.className as string | null }),
        },
      }
    },
    parseHTML() {
      return [
        {
          tag,
          getAttrs: (element) => (classes.some((className) => element.classList.contains(className)) ? null : false),
        },
      ]
    },
    renderHTML({ HTMLAttributes }) {
      return [tag, HTMLAttributes, 0]
    },
  })

export const TEXT_COLOR_MARK = 'textColor'
export const HIGHLIGHT_MARK = 'highlight'

/** Left is the default, so it writes no class. */
const TextAlign = Extension.create({
  name: 'textAlign',
  addGlobalAttributes() {
    return [
      {
        types: ['heading', 'paragraph'],
        attributes: {
          textAlign: {
            default: null,
            parseHTML: (element) => ALIGNMENTS.find((align) => element.classList.contains(`text-${align}`)) ?? null,
            renderHTML: (attributes) => {
              const align = attributes.textAlign as string | null
              if (!align || align === 'left') return {}
              return { class: `text-${align}` }
            },
          },
        },
      },
    ]
  },
})

export const EXTENSIONS = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    trailingNode: false,
    link: {
      openOnClick: false,
      autolink: true,
      defaultProtocol: 'https',
      protocols: ['mailto', 'tel'],
      HTMLAttributes: { target: '_blank', rel: 'noopener noreferrer', class: null },
    },
  }),
  classMark(TEXT_COLOR_MARK, 'span', classesOf(TEXT_COLORS)),
  classMark(HIGHLIGHT_MARK, 'mark', classesOf(HIGHLIGHTS)),
  TextAlign,
  TableKit.configure({ table: { resizable: false } }),
  Image.configure({ inline: false, allowBase64: false }),
]

/** Word and Google Docs headings come as h1 to h6; the text keeps two levels (AC-6). */
export const transformPastedHTML = (html: string) =>
  html.replace(/<(\/?)h1\b/gi, '<$1h2').replace(/<(\/?)h[4-6]\b/gi, '<$1h3')
