import type { ComponentProps } from 'react'
import Markdown, { type Components } from 'react-markdown'

import { cn } from '@/lib/utils'

type MarkdownTextProps = { text: string; className?: string }

/** react-markdown hands each element its syntax-tree node too; the DOM must not get it. */
const domProps = <Props extends object>(props: Props & { node?: unknown }): Props => {
  const copy = { ...props }
  delete copy.node
  return copy
}

const H3 = ({ children, ...props }: ComponentProps<'h3'>) => (
  <h3 {...domProps(props)} className="mt-2 text-xl font-semibold text-foreground">
    {children}
  </h3>
)
const H4 = ({ children, ...props }: ComponentProps<'h4'>) => (
  <h4 {...domProps(props)} className="mt-1 text-lg font-semibold text-foreground">
    {children}
  </h4>
)
const H5 = ({ children, ...props }: ComponentProps<'h5'>) => (
  <h5 {...domProps(props)} className="text-base font-semibold text-foreground">
    {children}
  </h5>
)

/** Headings sit one level below the page's own (h2 sections), links open in a new tab (spec M3-03 AC-7). */
const COMPONENTS: Components = {
  h1: H3,
  h2: H3,
  h3: H4,
  h4: H5,
  h5: H5,
  h6: H5,
  a: ({ children, ...props }) => (
    <a
      {...domProps(props)}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-foreground underline underline-offset-4 hover:no-underline"
    >
      {children}
    </a>
  ),
  ul: (props) => <ul {...domProps(props)} className="grid list-disc gap-1 pl-6" />,
  ol: (props) => <ol {...domProps(props)} className="grid list-decimal gap-1 pl-6" />,
  strong: (props) => <strong {...domProps(props)} className="font-semibold text-foreground" />,
}

/**
 * A description written in the admin text editor, shown on a public page (spec M3-03 AC-7). Old plain text still
 * reads as paragraphs; raw HTML is dropped, never rendered.
 */
const MarkdownText = ({ text, className }: MarkdownTextProps) => (
  <div className={cn('grid gap-4', className)}>
    <Markdown components={COMPONENTS} skipHtml>
      {text}
    </Markdown>
  </div>
)

export default MarkdownText
