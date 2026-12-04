'use client'

import dynamic from 'next/dynamic'

import FieldFrame, { type FieldFrameProps } from '@/app/_components/shared/form/FieldFrame'
import { Skeleton } from '@/app/_components/ui/skeleton'

const MarkdownEditor = dynamic(() => import('@/app/_components/shared/form/MarkdownEditor'), {
  ssr: false,
  loading: () => <Skeleton className="h-60 w-full rounded-md" />,
})

type MarkdownFieldProps = Omit<FieldFrameProps, 'labelAside'> & {
  value: string
  onChange: (markdown: string) => void
  maxLength: number
}

const count = new Intl.NumberFormat('en-US')

/**
 * A long text with headings, bold, italic, lists and links, saved as Markdown (spec M3-03 AC-7). The editor runs in
 * the browser only, so a skeleton holds its place while it loads; the count shows how much room is left.
 */
const MarkdownField = ({ value, onChange, maxLength, ...frame }: MarkdownFieldProps) => (
  <FieldFrame
    {...frame}
    labelAside={
      <span className="text-sm text-muted-foreground tabular-nums">
        {count.format(value.length)} / {count.format(maxLength)}
      </span>
    }
  >
    {(control) => <MarkdownEditor label={frame.label} value={value} onChange={onChange} control={control} />}
  </FieldFrame>
)

export default MarkdownField
