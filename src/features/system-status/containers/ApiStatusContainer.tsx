'use client'

import { useApiStatus } from '../hooks/useApiStatus'
import { ApiStatusView } from '../views/ApiStatusView'

export function ApiStatusContainer() {
  const { retry, ...vm } = useApiStatus()
  return <ApiStatusView {...vm} onRetry={retry} />
}
