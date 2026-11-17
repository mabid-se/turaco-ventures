'use client'

import { cva } from 'class-variance-authority'
import type { LucideIcon } from 'lucide-react'
import { type ReactNode, useEffect, useRef } from 'react'

const badge = cva('grid size-12 place-items-center rounded-full', {
  variants: {
    tone: {
      success: 'bg-success text-success-foreground',
      warning: 'bg-warning text-warning-foreground',
      info: 'bg-info text-info-foreground',
    },
  },
})

type ResultCardProps = {
  tone: 'success' | 'warning' | 'info'
  icon: LucideIcon
  title: string
  /** h1 when the card is the page itself (verify email), h2 when it replaces a form under the page's h1. */
  level?: 'h1' | 'h2'
  /** Move focus to the heading when the card replaces a form (spec M2-01 AC-10). */
  takeFocus?: boolean
  children?: ReactNode
}

/** A state that replaces an auth form: "Check your email", "Password changed", an expired link (spec M2-01). */
const ResultCard = ({
  tone,
  icon: Icon,
  title,
  level: Heading = 'h2',
  takeFocus = true,
  children,
}: ResultCardProps) => {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (takeFocus) headingRef.current?.focus()
  }, [takeFocus])

  return (
    <div>
      <span className={badge({ tone })}>
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <Heading ref={headingRef} tabIndex={-1} className="mt-5 text-h2 outline-none">
        {title}
      </Heading>
      {children}
    </div>
  )
}

export default ResultCard
