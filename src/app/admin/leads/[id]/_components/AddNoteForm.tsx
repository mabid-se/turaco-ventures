'use client'

import TextareaField from '@/app/_components/shared/form/TextareaField'
import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { useAddLeadNote } from '@/hooks/use-lead-detail'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

/** The API takes 1 to 2000 characters after trimming (API M2-04 `CreateLeadNoteDto`). */
const NOTE_MAX = 2000

const noteSchema = z.object({
  text: z.string().trim().min(1, 'Write a note first').max(NOTE_MAX, 'Keep the note to 2000 characters or fewer'),
})
type NoteValues = z.infer<typeof noteSchema>

/**
 * "Add a note" (spec M2-05 AC-15): one request per press, the button busy ("Adding") until it answers, a toast when
 * it is added, and the text kept when it fails.
 */
const AddNoteForm = ({ leadId }: { leadId: string }) => {
  const add = useAddLeadNote(leadId)
  const form = useForm<NoteValues>({ resolver: zodResolver(noteSchema), defaultValues: { text: '' } })
  const text = useWatch({ control: form.control, name: 'text' })

  const submit = form.handleSubmit((values) => {
    if (add.isPending) return
    add.mutate(values.text, {
      onSuccess: () => {
        toast.success('Note added')
        form.reset({ text: '' })
      },
    })
  })

  return (
    <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-3 border-t pt-5">
      <TextareaField
        label="Add a note"
        placeholder="What happened, what comes next"
        rows={3}
        error={form.formState.errors.text?.message}
        {...form.register('text')}
      />
      {add.isError && <FormAlert>We could not add the note. Your text is still here; try again.</FormAlert>}
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
          {text.length} / {NOTE_MAX}
        </span>
        <Button type="submit" disabled={text.trim() === '' || add.isPending}>
          {add.isPending && 'Adding'}
          {!add.isPending && 'Add note'}
        </Button>
      </div>
    </form>
  )
}

export default AddNoteForm
