'use client'

import type { Turnstile, TurnstileStatus } from '@/hooks/use-turnstile'
import { TURNSTILE_SCRIPT_URL, WHATSAPP_LINK } from '@/lib/constants'
import { CircleAlert, ShieldCheck } from 'lucide-react'
import Script from 'next/script'

const STATUS_MESSAGES: Partial<Record<TurnstileStatus, string>> = {
  expired: 'The security check expired. Please complete it again.',
  failed: 'The security check failed. Please try again.',
  'load-error': 'The security check did not load. Reload the page, or send your message on WhatsApp.',
}

const Message = ({ text, withWhatsApp }: { text: string; withWhatsApp: boolean }) => (
  <p className="mt-1.5 flex items-start gap-1.5 text-sm text-destructive">
    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
    <span>{text}</span>
    {withWhatsApp && (
      <a href={WHATSAPP_LINK} className="font-semibold underline underline-offset-4">
        WhatsApp
      </a>
    )}
  </p>
)

/**
 * Cloudflare Turnstile for the public forms (spec M1-02 AC-9, Decision 2; reused by M1-05 and M1-06). The script loads
 * once through next/script; the widget's own problems come first, then the form's error for the token.
 */
const TurnstileWidget = ({ turnstile, error }: { turnstile: Turnstile; error?: string }) => {
  const { mode, status, attachContainer, onScriptReady, onScriptError } = turnstile
  if (mode === 'unavailable') return null

  if (mode === 'skipped') {
    return (
      <div className="flex min-h-16 items-center gap-3 rounded-md border border-dashed px-4 text-sm text-muted-foreground">
        <ShieldCheck className="size-5 shrink-0" aria-hidden="true" />
        Security check skipped (no site key)
      </div>
    )
  }

  const message = STATUS_MESSAGES[status] ?? error

  return (
    <div role="group" aria-label="Security check">
      <Script src={TURNSTILE_SCRIPT_URL} onReady={onScriptReady} onError={onScriptError} />
      <div ref={attachContainer} className="min-h-16" />
      {message && <Message text={message} withWhatsApp={status === 'load-error'} />}
    </div>
  )
}

export default TurnstileWidget
