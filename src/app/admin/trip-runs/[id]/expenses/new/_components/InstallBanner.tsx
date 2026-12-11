'use client'

import { Smartphone, X } from 'lucide-react'

import { Button } from '@/app/_components/ui/button'
import { useInstallPrompt } from '@/hooks/use-install-prompt'

/**
 * "Install Turaco on your phone" above the add-expense form (spec M6-07 AC-4 to AC-8, mockup `m6-03`): Install opens
 * the browser's dialog; on an iPhone the Share steps replace it (Q5 B). Shown only when the browser can install.
 */
const InstallBanner = () => {
  const { status, install, dismiss } = useInstallPrompt()
  if (status === 'hidden') return null

  return (
    <section
      aria-label="Install the app"
      className="mt-6 flex items-center gap-3 rounded-2xl border bg-secondary p-3 text-secondary-foreground transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-card text-foreground">
        <Smartphone aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Install Turaco on your phone</p>
        {status === 'install' && (
          <p className="hidden text-sm xs:block">Open your trip runs from your home screen in one tap.</p>
        )}
        {status === 'iphone' && <p className="text-sm">Tap Share, then Add to Home Screen</p>}
      </div>
      {status === 'install' && (
        <Button type="button" className="shrink-0" onClick={() => void install()}>
          Install
        </Button>
      )}
      <Button type="button" variant="ghost" size="icon" className="shrink-0" aria-label="Not now" onClick={dismiss}>
        <X aria-hidden="true" />
      </Button>
    </section>
  )
}

export default InstallBanner
