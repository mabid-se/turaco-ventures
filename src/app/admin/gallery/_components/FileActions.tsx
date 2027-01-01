'use client'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import type { useMediaActions } from '@/hooks/use-gallery'
import { canSee, type Role } from '@/lib/auth'
import type { MediaFile } from '@/lib/gallery'
import { Eye, EyeOff, LoaderCircle, Trash2 } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { toast } from 'sonner'

const FADE = 'grid gap-3 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0'

const IN_USE = {
  one: 'A page uses it, so it cannot be removed. Take it off that page first.',
  many: 'Pages use it, so it cannot be removed. Take it off those pages first.',
}

type Actions = ReturnType<typeof useMediaActions>
type QuestionProps = { file: MediaFile; remove: Actions['remove']; onKeep: () => void; onRemoved: () => void }

/** The question before removing (AC-7), or why nothing was removed (409, 503). It takes the footer's place. */
const RemoveQuestion = ({ file, remove, onKeep, onRemoved }: QuestionProps) => {
  const titleId = useId()
  const keep = useRef<HTMLButtonElement>(null)
  useEffect(() => keep.current?.focus(), [])

  if (remove.error) {
    return (
      <div className={FADE}>
        <FormAlert>
          <span className="block font-semibold">Nothing was removed</span> {remove.error.message}
        </FormAlert>
        <Button type="button" variant="outline" onClick={onKeep} className="justify-self-start">
          Back
        </Button>
      </div>
    )
  }

  const submit = () =>
    remove.mutate(undefined, {
      onSuccess: () => {
        toast.success('File removed', { description: 'It is gone from the gallery and the storage.' })
        onRemoved()
      },
    })

  return (
    <div role="group" aria-labelledby={titleId} className={FADE}>
      <div>
        <p id={titleId} className="font-semibold">
          {`Remove ${file.caption ?? `this ${file.type}`} for good?`}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {`This cannot be undone. Copied addresses of this ${file.type} stop working.`}
        </p>
      </div>
      {remove.isPending && (
        <Button type="button" variant="outline" disabled aria-busy="true">
          <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
          Removing
        </Button>
      )}
      {!remove.isPending && (
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="destructive" onClick={submit} className="flex-1 sm:flex-none">
            <Trash2 aria-hidden="true" />
            Yes, remove it
          </Button>
          <Button ref={keep} type="button" variant="outline" onClick={onKeep} className="flex-1 sm:flex-none">
            Keep it
          </Button>
        </div>
      )}
    </div>
  )
}

type HideButtonProps = { file: MediaFile; hide: Actions['hide'] }

const HideButton = ({ file, hide }: HideButtonProps) => {
  const Icon = file.hidden ? Eye : EyeOff
  const submit = () =>
    hide.mutate(!file.hidden, {
      onSuccess: () => {
        if (file.hidden) toast.success('File shown again', { description: 'It is back in the list.' })
        else toast.success('File hidden', { description: 'It left the list. Pages that use it do not change.' })
      },
    })
  return (
    <Button
      type="button"
      variant="outline"
      disabled={hide.isPending}
      aria-busy={hide.isPending || undefined}
      onClick={submit}
      className="flex-1 sm:flex-none"
    >
      <Icon aria-hidden="true" />
      {file.hidden ? 'Show again' : 'Hide'}
    </Button>
  )
}

type FileActionsProps = { file: MediaFile; role: Role; actions: Actions; onRemoved: () => void }

/** Hide and "Show again" for admins, "Remove for good" for the super admin (spec M9-04 AC-6 to AC-8). */
const FileActions = ({ file, role, actions, onRemoved }: FileActionsProps) => {
  const { hide, remove } = actions
  const [isAsking, setAsking] = useState(false)
  const reasonId = useId()
  if (!canSee(role, 'gallery-hiding')) return null
  const canRemove = canSee(role, 'gallery-removing')
  const isUsed = file.usedCount > 0
  const keep = () => {
    remove.reset()
    setAsking(false)
  }

  return (
    <div className="border-t bg-card p-4 sm:p-5">
      {isAsking && <RemoveQuestion file={file} remove={remove} onKeep={keep} onRemoved={onRemoved} />}
      {!isAsking && (
        <div className="grid gap-2">
          <div className="flex flex-wrap gap-2">
            <HideButton file={file} hide={hide} />
            {canRemove && (
              <Button
                type="button"
                variant="ghost"
                disabled={isUsed || hide.isPending}
                aria-describedby={isUsed ? reasonId : undefined}
                onClick={() => setAsking(true)}
                className="flex-1 text-destructive sm:flex-none"
              >
                <Trash2 aria-hidden="true" />
                Remove for good
              </Button>
            )}
          </div>
          {canRemove && isUsed && (
            <p id={reasonId} className="text-sm text-muted-foreground">
              {file.usedCount === 1 ? IN_USE.one : IN_USE.many}
            </p>
          )}
          {hide.error && <FormAlert>{hide.error.message}</FormAlert>}
        </div>
      )}
    </div>
  )
}

export default FileActions
