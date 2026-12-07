'use client'

import { useQuoteOpener } from '@/hooks/use-quote-opener'
import { quoteLink, REQUEST_QUOTE_PAGE_LINK } from '@/lib/constants'
import type { QuickQuoteOpening } from '@/lib/quick-quote'
import Link from 'next/link'
import type { ComponentProps, MouseEvent } from 'react'

type QuoteLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & { opening: QuickQuoteOpening }

/** The page link for an opening, without the empty parts (AC-9). */
const hrefOf = (opening: QuickQuoteOpening) => {
  const filled = Object.entries(opening).filter((entry): entry is [string, string] => Boolean(entry[1]))
  return filled.length > 0 ? quoteLink(Object.fromEntries(filled)) : REQUEST_QUOTE_PAGE_LINK
}

/**
 * A "Request a quote" link (spec M4-07 AC-8, Q2 A): a plain click opens the quote dialog with the opening's item; a new
 * tab, a modified click or a page without the dialog goes to /request-quote with the same item (AC-9).
 */
const QuoteLink = ({ opening, onClick, ...props }: QuoteLinkProps) => {
  const open = useQuoteOpener()
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    const isPlain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
    if (!open || event.defaultPrevented || !isPlain) return
    event.preventDefault()
    open(opening)
  }
  return <Link href={hrefOf(opening)} onClick={handleClick} {...props} />
}

export default QuoteLink
