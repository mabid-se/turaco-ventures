import { fireEvent } from '@testing-library/react'
import { RouterContext } from 'next/dist/shared/lib/router-context.shared-runtime'
import type { NextRouter } from 'next/router'
import type { ReactNode } from 'react'

const ROUTER = { push: async () => true, prefetch: async () => {} } as unknown as NextRouter

/** Next's `<Link>` only takes over a click inside a running app; without this every link looks like a plain one. Tests get
 * the `<Link>` of Next's older router, so this gives it that router. */
export const InsideApp = ({ children }: { children: ReactNode }) => (
  <RouterContext.Provider value={ROUTER}>{children}</RouterContext.Provider>
)

/**
 * True when the browser itself opens the link, so the page loads fresh with its own script rule (spec M9-08 AC-4).
 * Render inside `InsideApp`. The click goes nowhere in the test.
 */
export function loadsFresh(link: HTMLElement) {
  let isStopped = true
  const read = (event: MouseEvent) => {
    isStopped = event.defaultPrevented
    event.preventDefault()
  }
  window.addEventListener('click', read, { once: true })
  fireEvent.click(link)
  return !isStopped
}
