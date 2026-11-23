'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * The admin command palette's open state (spec M2-03 AC-11). Ctrl K (Cmd K on a Mac) toggles it anywhere in the
 * shell. It remembers what had focus when it opened and `restoreFocus` puts focus back there on close: Radix only
 * returns focus to a Dialog trigger, and the palette has none.
 */
export function useCommandPalette() {
  const [isOpen, setOpen] = useState(false)
  const isOpenRef = useRef(false)
  const returnTo = useRef<HTMLElement | null>(null)

  const setIsOpen = useCallback((next: boolean) => {
    if (next && !isOpenRef.current && document.activeElement instanceof HTMLElement) {
      returnTo.current = document.activeElement
    }
    isOpenRef.current = next
    setOpen(next)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey)) return
      event.preventDefault()
      setIsOpen(!isOpenRef.current)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setIsOpen])

  /** For the dialog's `onCloseAutoFocus`: focus goes back where it was, not to the page body. */
  const restoreFocus = useCallback((event: Event) => {
    event.preventDefault()
    returnTo.current?.focus()
  }, [])

  return { isOpen, setIsOpen, restoreFocus }
}
