import type { ApiHealth } from '@/features/system-status/types'
import { formatDate } from '@/lib/format/formatDate'

type ApiStatusViewProps = {
  isLoading: boolean
  health: ApiHealth | null
  errorMessage: string | null
  onRetry: () => void
}

export function ApiStatusView(props: ApiStatusViewProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-6 px-5 py-16">
      <h1 className="font-heading text-h2 text-foreground">API status</h1>
      <StatusBody {...props} />
    </main>
  )
}

function StatusBody({ isLoading, health, errorMessage, onRetry }: ApiStatusViewProps) {
  if (isLoading) {
    return (
      <p role="status" aria-busy="true" className="text-muted-foreground">
        Checking the API...
      </p>
    )
  }

  if (errorMessage) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-4 rounded-xl border border-destructive bg-card p-5 text-card-foreground shadow-sm"
      >
        <p>{errorMessage}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Try again
        </button>
      </div>
    )
  }

  if (!health) return null

  return (
    <ul className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm">
      <li className="font-semibold">API: {health.status}</li>
      <li>Database: {health.database}</li>
      <li className="text-sm text-muted-foreground">Last checked: {formatDate(health.checkedAt)}</li>
    </ul>
  )
}
