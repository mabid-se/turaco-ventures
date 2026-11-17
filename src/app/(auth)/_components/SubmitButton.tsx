import { Button } from '@/app/_components/ui/button'
import { LoaderCircle } from 'lucide-react'

type SubmitButtonProps = { isBusy: boolean; label: string; busyLabel: string }

/**
 * An auth form's one primary button (spec M2-01 AC-10). While the request runs it becomes a busy, non-submitting
 * button ("Signing in…"), so a second press sends nothing.
 */
const SubmitButton = ({ isBusy, label, busyLabel }: SubmitButtonProps) => {
  if (isBusy) {
    return (
      <Button type="button" size="lg" aria-disabled="true" aria-busy="true" className="w-full">
        <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
        {busyLabel}
      </Button>
    )
  }
  return (
    <Button type="submit" size="lg" className="w-full">
      {label}
    </Button>
  )
}

export default SubmitButton
