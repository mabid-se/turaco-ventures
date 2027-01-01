'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import { ACCOUNT_PAGE_LINK } from '@/lib/account'
import { PRIVACY_PAGE_LINK, TERMS_PAGE_LINK } from '@/lib/constants'
import { isActiveLink } from '@/lib/utils'

/** Pages people need to copy from (spec M9-07 Q1 A): My account, a shared quotation, Terms and Privacy. */
const COPYABLE_PAGES = [ACCOUNT_PAGE_LINK, '/q', TERMS_PAGE_LINK, PRIVACY_PAGE_LINK]

/** A photo or video at the pointer, also under an overlay: browsers offer "Save image" through one. */
const isOnPhoto = ({ target, clientX, clientY }: MouseEvent) =>
  [target, ...(document.elementsFromPoint?.(clientX, clientY) ?? [])].some(
    (element) => element instanceof Element && element.matches('img, video'),
  )

const isIn = (selector: string, { target }: Event) => target instanceof Element && target.closest(selector) !== null

const stopDrag = (event: DragEvent) => {
  if (!isIn('input, textarea', event) && isOnPhoto(event)) event.preventDefault()
}
/** A photo that is a link keeps its menu, for "Open in new tab" (Q2 B). */
const stopMenu = (event: MouseEvent) => {
  if (!isIn('a, input, textarea', event) && isOnPhoto(event)) event.preventDefault()
}

/**
 * Discourages copying on the public website (spec M9-07); it cannot prevent it. Its mark switches off text selection
 * through `globals.css`, in dialogs too, and photos can no longer be dragged or saved from the right-click menu.
 */
const CopyGuard = () => {
  const pathname = usePathname() ?? ''
  const isCopyable = COPYABLE_PAGES.some((link) => isActiveLink(pathname, link))

  useEffect(() => {
    if (isCopyable) return
    document.addEventListener('dragstart', stopDrag)
    document.addEventListener('contextmenu', stopMenu)
    return () => {
      document.removeEventListener('dragstart', stopDrag)
      document.removeEventListener('contextmenu', stopMenu)
    }
  }, [isCopyable])

  if (isCopyable) return null
  return <span hidden data-copying="blocked" data-testid="copy-guard" />
}

export default CopyGuard
