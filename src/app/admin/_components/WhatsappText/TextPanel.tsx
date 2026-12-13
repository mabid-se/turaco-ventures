'use client'

import { CircleAlert, RefreshCw } from 'lucide-react'
import { type KeyboardEvent, useRef } from 'react'

import { Button } from '@/app/_components/ui/button'
import { Label } from '@/app/_components/ui/label'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { Textarea } from '@/app/_components/ui/textarea'
import type { TextLanguage } from '@/hooks/use-quotation-share'
import { ApiError } from '@/lib/api'

export const LANGUAGES: { lang: TextLanguage; tab: string; box: string }[] = [
  { lang: 'en', tab: 'English', box: 'English text' },
  { lang: 'ur', tab: 'اردو Urdu', box: 'Urdu text' },
]

type TabsProps = { lang: TextLanguage; onChange: (lang: TextLanguage) => void }

/** "English" and "اردو Urdu" (spec M4-05 AC-3, UI states); Left and Right move between them. */
export const LanguageTabs = ({ lang, onChange }: TabsProps) => {
  const tabs = useRef<Record<TextLanguage, HTMLButtonElement | null>>({ en: null, ur: null })
  const move = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const next = lang === 'en' ? 'ur' : 'en'
    onChange(next)
    tabs.current[next]?.focus()
  }
  return (
    <div role="tablist" aria-label="Language" className="flex gap-6 border-b">
      {LANGUAGES.map((item) => (
        <button
          key={item.lang}
          ref={(tab) => {
            tabs.current[item.lang] = tab
          }}
          type="button"
          role="tab"
          id={`wa-tab-${item.lang}`}
          aria-selected={lang === item.lang}
          aria-controls={`wa-panel-${item.lang}`}
          tabIndex={lang === item.lang ? 0 : -1}
          onClick={() => onChange(item.lang)}
          onKeyDown={move}
          className="relative inline-flex min-h-11 cursor-pointer items-center px-1 text-sm font-semibold text-muted-foreground transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary after:opacity-0 hover:text-foreground aria-selected:text-foreground aria-selected:after:opacity-100 motion-reduce:transition-none"
        >
          {item.tab}
        </button>
      ))}
    </div>
  )
}

/** What a 404 says: "Quotation not found" (spec M4-05 AC-7) or "Payment not found" (spec M6-05 AC-10). */
export type NotFoundLines = { title: string; line: string }

type PanelProps = {
  lang: TextLanguage
  text: string | undefined
  error: Error | null
  notFound: NotFoundLines
  onEdit: (text: string) => void
  onRetry: () => void
}

type FailedProps = { error: Error; notFound: NotFoundLines; onRetry: () => void }

/** A failed text (spec M4-05 AC-7): the not-found lines on a 404, otherwise the failure with "Try again". */
const LoadFailed = ({ error, notFound: lines, onRetry }: FailedProps) => {
  const notFound = error instanceof ApiError && error.status === 404
  const [title, line] = notFound ? [lines.title, lines.line] : ['We could not load the text', UNREACHABLE]
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-destructive/40 p-3 text-sm text-destructive"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        <p className="mt-1">{line}</p>
        {!notFound && (
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onRetry}>
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
        )}
      </div>
    </div>
  )
}

const UNREACHABLE = 'We could not reach the server. Please try again in a minute.'

/** One language's text: loading, failed, or the editable box (Urdu right to left). */
export const TextPanel = ({ lang, text, error, notFound, onEdit, onRetry }: PanelProps) => {
  const item = LANGUAGES.find((language) => language.lang === lang)!
  const boxId = `wa-text-${lang}`
  return (
    <div role="tabpanel" id={`wa-panel-${lang}`} aria-labelledby={`wa-tab-${lang}`} className="pt-4">
      {error && <LoadFailed error={error} notFound={notFound} onRetry={onRetry} />}
      {!error && text === undefined && (
        <div role="status" aria-busy="true" aria-label="Loading the text" className="grid gap-3">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-40" />
        </div>
      )}
      {!error && text !== undefined && (
        <div className="grid gap-2 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
          <Label htmlFor={boxId}>{item.box}</Label>
          <Textarea
            id={boxId}
            rows={16}
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            lang={lang}
            value={text}
            onChange={(event) => onEdit(event.target.value)}
            className="text-sm"
          />
        </div>
      )}
    </div>
  )
}
