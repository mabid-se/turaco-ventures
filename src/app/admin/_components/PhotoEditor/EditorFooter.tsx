import { Button } from '@/app/_components/ui/button'
import { Check, LoaderCircle } from 'lucide-react'

export type FooterState = 'unchanged' | 'changed' | 'uploading' | 'saving'

type FooterFacts = { isSaving: boolean; isUploading: boolean; isChanged: boolean }

/** Saving wins over running uploads, which win over changes (spec M3-01 AC-7, AC-8). */
export function footerState({ isSaving, isUploading, isChanged }: FooterFacts): FooterState {
  if (isSaving) return 'saving'
  if (isUploading) return 'uploading'
  if (isChanged) return 'changed'
  return 'unchanged'
}

const FOOTER_TEXT: Record<FooterState, string> = {
  unchanged: 'No changes yet',
  changed: 'You have unsaved changes',
  uploading: 'Wait for the uploads to finish',
  saving: 'Saving',
}

type EditorFooterProps = { state: FooterState; onSave: () => void }

/** The editor's status line and "Save photos", which works only with changes and no running upload. */
const EditorFooter = ({ state, onSave }: EditorFooterProps) => {
  const isSaving = state === 'saving'

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {FOOTER_TEXT[state]}
      </p>
      <Button
        type="button"
        disabled={state !== 'changed'}
        aria-busy={isSaving || undefined}
        onClick={onSave}
        className="group/save"
      >
        <LoaderCircle
          aria-hidden="true"
          className="hidden animate-spin group-aria-busy/save:block motion-reduce:animate-none"
        />
        <Check aria-hidden="true" className="group-aria-busy/save:hidden" />
        {isSaving ? 'Saving' : 'Save photos'}
      </Button>
    </div>
  )
}

export default EditorFooter
