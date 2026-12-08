'use client'

import { Copy } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/app/_components/ui/dialog'
import { type TextLanguage, useWhatsappText } from '@/hooks/use-quotation-share'
import { displayPhone, whatsappLinkOf } from '@/lib/leads'
import type { QuotationDetail } from '@/lib/quotation-builder'
import { SHEET_DIALOG } from '@/lib/utils'

import { LanguageTabs, TextPanel } from './WhatsappTextPanel'

type Edits = Record<TextLanguage, string | null>

/**
 * The dialog's body: the tabs, the shown language's text, and Copy text and Open in WhatsApp (spec M4-05 AC-2 to AC-7).
 * English loads on opening, Urdu when its tab is first shown; edits stay per tab until the dialog closes.
 */
const WhatsappBody = ({ quotation }: { quotation: QuotationDetail }) => {
  const [lang, setLang] = useState<TextLanguage>('en')
  const [urduShown, setUrduShown] = useState(false)
  const [edits, setEdits] = useState<Edits>({ en: null, ur: null })
  const texts = {
    en: useWhatsappText(quotation.id, 'en', true),
    ur: useWhatsappText(quotation.id, 'ur', urduShown),
  }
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
          onEdit={(text) => setEdits((before) => ({ ...before, [lang]: text }))}
          onRetry={() => void current.refetch()}
        />
        <p className="mt-2 text-sm text-muted-foreground">
          Change it here before you copy it; the change is not saved. The link line shows only when the quotation has a
          link.
        </p>
      </div>
      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" disabled={!isReady} onClick={() => void copy()}>
          <Copy aria-hidden="true" />
          Copy text
        </Button>
        {isReady && (
          <Button asChild variant="whatsapp">
            <a href={whatsappLinkOf(quotation.lead.phone, shown)} target="_blank" rel="noopener noreferrer">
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

type Props = { quotation: QuotationDetail; open: boolean; onOpenChange: (open: boolean) => void }

/**
 * "WhatsApp text" (spec M4-05, mockup `m4-03` round 4): the API's message in English or Urdu, to change, copy or send to
 * the lead's phone. Closing drops the texts and the edits, so the next opening starts from the API's text (AC-4, AC-8).
 */
const WhatsappTextDialog = ({ quotation, open, onOpenChange }: Props) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className={SHEET_DIALOG}>
      <div>
        <DialogTitle className="text-h3">WhatsApp text</DialogTitle>
        <DialogDescription className="mt-1 text-muted-foreground">
          {`For ${quotation.lead.name}, ${displayPhone(quotation.lead.phone)}. Opens WhatsApp with this text.`}
        </DialogDescription>
      </div>
      <WhatsappBody quotation={quotation} />
    </DialogContent>
  </Dialog>
)

export default WhatsappTextDialog
