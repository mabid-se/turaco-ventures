import '@testing-library/jest-dom/vitest'
import { configure } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'

import { connectReporter } from '@/lib/error-reporting'
import { server } from './msw/server'

// findBy and waitFor give up after 1 s by default, too soon when the whole suite runs at once. Passing tests take no longer.
configure({ asyncUtilTimeout: 5_000 })

// jsdom has no layout observers and no matchMedia; Embla (the Carousel primitive) needs them (spec M1-01).
// Tests that need a media query to match stub matchMedia themselves with vi.stubGlobal.
if (typeof window !== 'undefined') {
  class NoopObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }
  // cmdk (the Command primitive, spec M2-03) scrolls the selected option into view; jsdom has no scrolling.
  Element.prototype.scrollIntoView ??= () => {}
  // The text editor (Tiptap, spec M7-15) measures the selection to keep the caret in view, and finds the place under
  // a click; jsdom has no layout.
  Range.prototype.getBoundingClientRect ??= () => new DOMRect()
  Range.prototype.getClientRects ??= () => [] as unknown as DOMRectList
  document.elementFromPoint ??= () => null
  globalThis.IntersectionObserver ??= NoopObserver as unknown as typeof IntersectionObserver
  globalThis.ResizeObserver ??= NoopObserver as unknown as typeof ResizeObserver
  window.matchMedia ??= (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}

// Any request without a handler fails the test, so no test reaches a real API.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  server.resetHandlers()
  // Errors waiting for Sentry (spec M7-12 AC-5) belong to the test that reported them; none carries into the next.
  connectReporter(null)
})
afterAll(() => server.close())

// jsdom has no object URLs; a receipt photo is shown from the device until it is saved (spec M9-09 AC-5).
URL.createObjectURL ??= () => 'blob:preview'
URL.revokeObjectURL ??= () => {}
