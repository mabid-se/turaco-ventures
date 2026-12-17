'use client'

import dynamic from 'next/dynamic'

import FieldFrame, { type FieldFrameProps } from '@/app/_components/shared/form/FieldFrame'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { PhotoKind } from '@/hooks/use-photo-uploads'
import { readableLength } from '@/lib/rich-text'

const Editor = dynamic(() => import('./Editor'), {
  ssr: false,
  loading: () => <Skeleton className="h-60 w-full rounded-md" />,
})

type RichTextFieldProps = Omit<FieldFrameProps, 'labelAside'> & {
  value: string
  onChange: (html: string) => void
  /** The field's text limit, in readable characters (API M7-11 table). */
  maxLength: number
  /** What the text belongs to: the upload link's purpose for photos in the text. */
  photoKind: PhotoKind
}

const count = new Intl.NumberFormat('en-US')

/**
 * A long description with headings, colors, tables and photos, saved as HTML (spec M7-15). The editor runs in the
 * browser only, so a skeleton holds its place while it loads; the count shows the readable characters (AC-7).
 */
const RichTextField = ({ value, onChange, maxLength, photoKind, ...frame }: RichTextFieldProps) => {
  const length = readableLength(value)
  return (
    <FieldFrame
      {...frame}
      labelAside={
        <span
          data-over={length > maxLength || undefined}
          className="text-sm text-muted-foreground tabular-nums data-over:text-destructive"
        >
          {count.format(length)} / {count.format(maxLength)}
        </span>
      }
    >
      {(control) => (
        <Editor label={frame.label} value={value} onChange={onChange} control={control} photoKind={photoKind} />
      )}
    </FieldFrame>
  )
}

export type { PhotoKind }
export default RichTextField
