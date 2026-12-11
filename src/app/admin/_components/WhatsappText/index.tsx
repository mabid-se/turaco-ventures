'use client'

import { Copy } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { DialogFooter } from '@/app/_components/ui/dialog'
import type { TextLanguage } from '@/hooks/use-quotation-share'

import { LanguageTabs, type NotFoundLines, TextPanel } from './TextPanel'

type Edits = Record<TextLanguage, string | null>

/** One language's text as a query hook gives it: the quotation's (spec M4-05) or the payment's (spec M6-05). */
type TextQuery = { data: string | undefined; error: Error | null; refetch: () => unknown }

type WhatsappTextProps = {
  /** The quotation's or payment's id. */
  id: string
  /** The query hook for one language's text; `enabled` turns true when its tab is first shown. Never changes. */
  useText: (id: string, lang: TextLanguage, enabled: boolean) => TextQuery
  /** The `wa.me` link that opens WhatsApp with the shown text. */
  linkOf: (text: string) => string
  /** The line under the text box. */
  hint: string
  notFound: NotFoundLines
}

/**
 * A WhatsApp text dialog's body (spec M4-05 AC-2 to AC-7, M6-05 AC-10): the language tabs, the shown language's text,
 * and Copy text and Open in WhatsApp. English loads on opening, Urdu when its tab is first shown; edits stay per tab
 * until the dialog closes.
 */
const WhatsappText = ({ id, useText, linkOf, hint, notFound }: WhatsappTextProps) => {
  const [lang, setLang] = useState<TextLanguage>('en')
  const [urduShown, setUrduShown] = useState(false)
  const [edits, setEdits] = useState<Edits>({ en: null, ur: null })
  const texts = { en: useText(id, 'en', true), ur: useText(id, 'ur', urduShown) }
  const current = texts[lang]
  const shown = edits[lang] ?? current.data
  const isReady = !current.error && shown !== undefined

  const choose = (next: TextLanguage) => {
    setLang(next)
    if (next === 'ur') setUrduShown(true)
  }
  const copy = async () => {
    if (shown === undefined) return
    try {
      await navigator.clipboard.writeText(shown)
      toast.success('WhatsApp text copied')
    } catch {
      // The text stays in the box, where it can be selected and copied by hand.
    }
  }

  return (
    <>
      <div>
        <LanguageTabs lang={lang} onChange={choose} />
        <TextPanel
          lang={lang}
          text={shown}
          error={current.error}
          notFound={notFound}
          onEdit={(text) => setEdits((before) => ({ ...before, [lang]: text }))}
          onRetry={() => void current.refetch()}
        />
        <p className="mt-2 text-sm text-muted-foreground">{hint}</p>
      </div>
      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" disabled={!isReady} onClick={() => void copy()}>
          <Copy aria-hidden="true" />
          Copy text
        </Button>
        {isReady && (
          <Button asChild variant="whatsapp">
            <a href={linkOf(shown)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon aria-hidden="true" />
              Open in WhatsApp
            </a>
          </Button>
        )}
        {!isReady && (
          <Button type="button" variant="whatsapp" disabled>
            <WhatsAppIcon aria-hidden="true" />
            Open in WhatsApp
          </Button>
        )}
      </DialogFooter>
    </>
  )
}

export default WhatsappText
