import { createEvent, fireEvent, render, screen } from '@testing-library/react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'

import CopyGuard from './CopyGuard'

vi.mock('next/navigation', () => ({ usePathname: vi.fn() }))
afterEach(() => vi.restoreAllMocks())

function show(pathname: string) {
  vi.mocked(usePathname).mockReturnValue(pathname)
  return render(
    <>
      <CopyGuard />
      <p>About the trip</p>
      <Image src="/lake.jpg" alt="Lake" width={40} height={30} />
      <video aria-label="Valley">
        <track kind="captions" />
      </video>
      <Link href="/trips/naran">
        <Image src="/naran.jpg" alt="Naran" width={40} height={30} />
      </Link>
      <button type="button" aria-label="Open photo">
        <Image src="/hunza.jpg" alt="Hunza" width={40} height={30} />
      </button>
      <input aria-label="Name" />
      <div data-testid="overlay" />
    </>,
  )
}

/** True when the page stopped the browser's own drag or menu. */
function isStopped(kind: 'dragStart' | 'contextMenu', element: Element) {
  const event = createEvent[kind](element)
  fireEvent(element, event)
  return event.defaultPrevented
}
const isMarked = () => screen.queryByTestId('copy-guard') !== null

describe('CopyGuard, which pages (spec M9-07 AC-1, AC-2, AC-7)', () => {
  it.each(['/', '/trips', '/trips/naran', '/contact', '/about', '/request-quote'])('blocks selecting on %s', (path) => {
    show(path)
    expect(isMarked()).toBe(true)
  })

  it.each(['/account', '/account/quotes/QT-2026-0001', '/q/token', '/terms', '/privacy'])(
    'leaves %s as it is',
    (path) => {
      show(path)
      expect(isMarked()).toBe(false)
      expect(isStopped('contextMenu', screen.getByRole('img', { name: 'Lake' }))).toBe(false)
    },
  )

  it('stops blocking when the visitor leaves the public pages', () => {
    const { rerender } = show('/trips')
    rerender(<Image src="/lake.jpg" alt="Lake" width={40} height={30} />)

    expect(isMarked()).toBe(false)
    expect(isStopped('contextMenu', screen.getByRole('img', { name: 'Lake' }))).toBe(false)
  })

  it('has its rules in globals.css, with form fields left selectable (AC-3)', () => {
    const css = readFileSync('src/app/globals.css', 'utf8')
    expect(css).toMatch(/body:has\(\[data-copying='blocked'\]\) \{\s+@apply select-none;/)
    expect(css).toMatch(/:is\(input, textarea, \[contenteditable='true'\]\) \{\s+@apply select-text;/)
  })
})

describe('CopyGuard, photos and videos (spec M9-07 AC-4, AC-5)', () => {
  it('stops dragging them, in links too, and nothing else', () => {
    show('/trips')

    for (const name of ['Lake', 'Naran', 'Hunza'])
      expect(isStopped('dragStart', screen.getByRole('img', { name }))).toBe(true)
    expect(isStopped('dragStart', screen.getByLabelText('Valley'))).toBe(true)
    expect(isStopped('dragStart', screen.getByText('About the trip'))).toBe(false)
    expect(isStopped('dragStart', screen.getByRole('textbox'))).toBe(false)
  })

  it('stops the menu on them, but not on a photo that is a link (Q2 B), a field or text', () => {
    show('/trips')

    expect(isStopped('contextMenu', screen.getByRole('img', { name: 'Lake' }))).toBe(true)
    expect(isStopped('contextMenu', screen.getByRole('img', { name: 'Hunza' }))).toBe(true)
    expect(isStopped('contextMenu', screen.getByLabelText('Valley'))).toBe(true)
    expect(isStopped('contextMenu', screen.getByRole('img', { name: 'Naran' }))).toBe(false)
    expect(isStopped('contextMenu', screen.getByRole('textbox'))).toBe(false)
    expect(isStopped('contextMenu', screen.getByText('About the trip'))).toBe(false)
  })

  it('stops the menu on a layer that lies over a photo', () => {
    show('/trips')
    const overlay = screen.getByTestId('overlay')
    document.elementsFromPoint = () => [overlay, screen.getByRole('img', { name: 'Lake' })]

    expect(isStopped('contextMenu', overlay)).toBe(true)
    Reflect.deleteProperty(document, 'elementsFromPoint')
  })
})
