import { CircleAlert } from 'lucide-react'

import { Button } from '@/app/_components/ui/button'

type ErrorStateProps = {
  title?: string
  /** The API's message (apiRequest errors) or one of the two web messages from M0-03. */
  message: string
  onRetry?: () => void
}

/** The one error block for lists and details (spec M0-05 AC-4). */
export function ErrorState({ title = 'Something went wrong', message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-xl border border-destructive bg-card p-5 text-card-foreground shadow-sm"
    >
      <p className="flex items-center gap-2 font-semibold text-destructive">
        <CircleAlert className="size-5" aria-hidden="true" />
        {title}
      </p>
      <p className="text-sm">{message}</p>
      {onRetry && (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
