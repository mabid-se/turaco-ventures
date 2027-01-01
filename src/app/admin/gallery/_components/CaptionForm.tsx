'use client'

import FormAlert from '@/app/_components/shared/FormAlert'
import FieldFrame from '@/app/_components/shared/form/FieldFrame'
import { Button } from '@/app/_components/ui/button'
import { Input } from '@/app/_components/ui/input'
import type { useMediaActions } from '@/hooks/use-gallery'
import type { MediaFile } from '@/lib/gallery'
import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const schema = z.object({ caption: z.string().trim().max(200, 'Use at most 200 characters.') })

const HINTS = {
  photo: 'Helps staff find the photo. Pages that already use the photo keep their own caption.',
  video: 'Helps staff find the video. Up to 200 characters.',
} as const

type CaptionFormProps = { file: MediaFile; save: ReturnType<typeof useMediaActions>['caption'] }

/** The caption with its own Save (spec M9-04 AC-5); an emptied one is saved as none. */
const CaptionForm = ({ file, save }: CaptionFormProps) => {
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { caption: file.caption ?? '' } })
  const submit = form.handleSubmit(({ caption }) => {
    if (save.isPending) return
    save.mutate(caption || null, {
      onSuccess: () => toast.success('Caption saved', { description: 'The gallery shows the new caption.' }),
    })
  })

  return (
    <form noValidate aria-label="Caption" onSubmit={submit} className="grid gap-2">
      <FieldFrame label="Caption" description={HINTS[file.type]} error={form.formState.errors.caption?.message}>
        {(control) => (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              {...control}
              autoComplete="off"
              placeholder={`What is in the ${file.type}?`}
              className="sm:flex-1"
              {...form.register('caption')}
            />
            <Button type="submit" disabled={save.isPending} aria-busy={save.isPending || undefined}>
              {save.isPending && (
                <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
              )}
              {save.isPending ? 'Saving' : 'Save caption'}
            </Button>
          </div>
        )}
      </FieldFrame>
      {save.error && <FormAlert>{save.error.message}</FormAlert>}
    </form>
  )
}

export default CaptionForm
