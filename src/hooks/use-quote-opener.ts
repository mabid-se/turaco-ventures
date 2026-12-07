'use client'

import type { QuickQuoteOpening } from '@/lib/quick-quote'
import { createContext, useContext } from 'react'

/** Opens the site's one quote dialog (spec M4-07 AC-8); null outside the public site frame. */
export const QuoteOpenerContext = createContext<((opening: QuickQuoteOpening) => void) | null>(null)

export const useQuoteOpener = () => useContext(QuoteOpenerContext)
