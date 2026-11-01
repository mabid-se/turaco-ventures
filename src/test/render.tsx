import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, renderHook } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'

/** A fresh client per test, with retries off so failures show at once. */
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

function wrapperFor(client: QueryClient) {
  const QueryWrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  return QueryWrapper
}

export function renderWithQuery(ui: ReactElement) {
  const client = createTestQueryClient()
  return { client, ...render(ui, { wrapper: wrapperFor(client) }) }
}

export function renderHookWithQuery<Result>(hook: () => Result) {
  const client = createTestQueryClient()
  return { client, ...renderHook(hook, { wrapper: wrapperFor(client) }) }
}
