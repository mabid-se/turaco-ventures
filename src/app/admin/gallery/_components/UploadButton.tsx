import { buttonVariants } from '@/app/_components/ui/button'
import { GALLERY_TYPES } from '@/lib/photos'
import { cn } from '@/lib/utils'
import { Upload } from 'lucide-react'
import type { ChangeEvent } from 'react'

type UploadButtonProps = {
  variant?: 'default' | 'outline'
  disabled: boolean
  onPick: (files: File[]) => void
}

/** "Upload": photos and videos, several at once (spec M9-04 AC-3). */
const UploadButton = ({ variant = 'default', disabled, onPick }: UploadButtonProps) => {
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    onPick(Array.from(event.currentTarget.files ?? []))
    event.currentTarget.value = ''
  }
  return (
    <label
      className={cn(
        buttonVariants({ variant }),
        'cursor-pointer has-focus-visible:ring-3 has-focus-visible:ring-ring/35 has-disabled:cursor-not-allowed has-disabled:opacity-50',
      )}
    >
      <input
        type="file"
        multiple
        accept={GALLERY_TYPES.join(',')}
        disabled={disabled}
        aria-describedby="upload-rules"
        onChange={onChange}
        className="sr-only"
      />
      <Upload aria-hidden="true" />
      Upload
    </label>
  )
}

export default UploadButton
