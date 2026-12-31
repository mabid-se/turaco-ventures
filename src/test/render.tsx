import { type QueryClient, QueryClientProvider, type QueryKey } from '@tanstack/react-query'
import { render, renderHook, screen } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'

import { createQueryClient } from '@/trpc/query-client'

/** The app's own client, so saves refresh as they do for staff (spec M9-05), with retries off so failures show at once. */
export function createTestQueryClient() {
  const client = createQueryClient()
  client.setDefaultOptions({ queries: { retry: false }, mutations: { retry: false } })
  return client
}

/** Data of screens opened earlier; the answer says which of them now count as old (spec M9-05). */
export function openedEarlier(client: QueryClient, ...keys: QueryKey[]) {
  keys.forEach((key) => client.setQueryData(key, 'seen earlier'))
  return () => keys.filter((key) => client.getQueryState(key)?.isInvalidated)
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

/**
 * Every JSON-LD block on the screen, parsed (spec M1-07). Script text is ignored by Testing Library by default, so the
 * query lifts `ignore`; the matcher picks the ld+json scripts by their type.
 */
export function getAllJsonLd(): Record<string, unknown>[] {
  const isJsonLd = (_: string, element: Element | null) => element?.getAttribute('type') === 'application/ld+json'
  return screen
    .queryAllByText(isJsonLd, { ignore: false })
    .map((script) => JSON.parse(script.textContent ?? '') as Record<string, unknown>)
}

/** Pass a client to start with the data of screens opened earlier. */
export function renderHookWithQuery<Result>(hook: () => Result, client = createTestQueryClient()) {
  return { client, ...renderHook(hook, { wrapper: wrapperFor(client) }) }
}

/**
 * A mocked answer that waits until the test releases it, so a busy state ("Saving", "Changing") can be checked before
 * the request ends, however slow the run (spec M2-07 AC-4, AC-8).
 */
export function holdAnswer() {
  let release = () => {}
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  return { held, release: () => release() }
}
