'use client'

import { Button } from '@/app/_components/ui/button'
import { chooseConsent, closeConsent, useConsent } from '@/hooks/use-consent'
import { PRIVACY_CHOICES_BUTTON_ID } from '@/app/_components/layout/PrivacyChoicesButton'
import { PRIVACY_PAGE_LINK } from '@/lib/constants'
import type { ConsentState } from '@/lib/visits'
import { ChartColumn, Check, CircleCheck, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef } from 'react'

/** The line a reopened banner shows for the current choice (spec M7-10 AC-6); a first visit shows none. */
const CHOICE_LINES: Record<ConsentState, string | null> = {
  yes: 'Your choice: Allow. We count your visits.',
  no: 'Your choice: No thanks. We do not count your visits.',
  none: 'No choice yet: we count visits from your country unless you say no.',
  ask: null,
}

/** Sends focus back to the footer button that reopened the banner. */
const focusOpener = () => document.getElementById(PRIVACY_CHOICES_BUTTON_ID)?.focus()

/**
 * The privacy choice card (spec M7-10, mockup `m7-10-consent-banner.html`): asks a visitor from the EU, the EEA, the UK
 * or Switzerland before their visit is counted, and opens again from "Privacy choices". A card, not a dialog: no
 * backdrop, the page stays usable (AC-8). It comes right after the skip link, and the footer after it makes room on
 * phones while it is open (`peer/consent`). It stays in the page while closed (`hidden`) for that.
 */
const ConsentBanner = () => {
  const { state, open, reopened } = useConsent()
  const heading = useRef<HTMLHeadingElement>(null)
  const line = CHOICE_LINES[state]

  // Opened from "Privacy choices": focus moves to the card, and Escape closes it without changing the choice.
  useEffect(() => {
    if (!reopened) return
    heading.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      closeConsent()
      focusOpener()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [reopened])

  const finish = (after: () => void) => {
    after()
    if (reopened) focusOpener()
  }

  return (
    <section
      aria-labelledby="consent-title"
      hidden={!open}
      data-state={open ? 'open' : 'closed'}
      className="peer/consent fixed inset-x-4 bottom-20 z-50 transition duration-300 ease-out motion-reduce:transition-none sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-md starting:translate-y-full starting:opacity-0"
    >
      <div className="relative rounded-xl border bg-card p-5 text-card-foreground shadow-lg">
        {reopened && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2"
            aria-label="Close privacy choice"
            onClick={() => finish(closeConsent)}
          >
            <X aria-hidden="true" />
          </Button>
        )}
        <div className="flex gap-4 pr-8">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-foreground">
            <ChartColumn className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="consent-title"
              ref={heading}
              tabIndex={-1}
              className="font-sans text-base font-semibold focus:outline-none"
            >
              Privacy choice
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              We count visits ourselves to see how people find us. May we count yours?{' '}
              <Link className="font-semibold text-foreground underline underline-offset-4" href={PRIVACY_PAGE_LINK}>
                Privacy
              </Link>
            </p>
          </div>
        </div>
        {reopened && line && <ChoiceLine text={line} marked={state !== 'none'} />}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <ChoiceButton label="Allow" pressed={state === 'yes'} onPress={() => finish(() => chooseConsent('yes'))} />
          <ChoiceButton label="No thanks" pressed={state === 'no'} onPress={() => finish(() => chooseConsent('no'))} />
        </div>
      </div>
    </section>
  )
}

const ChoiceLine = ({ text, marked }: { text: string; marked: boolean }) => (
  <p className="mt-4 flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
    {marked && <CircleCheck className="size-4 shrink-0 text-success" aria-hidden="true" />}
    {text}
  </p>
)

/** Allow and No thanks look the same (AC-8); the current choice gets a check and the Dune fill. */
const ChoiceButton = ({ label, pressed, onPress }: { label: string; pressed: boolean; onPress: () => void }) => (
  <Button
    variant="outline"
    aria-pressed={pressed}
    onClick={onPress}
    className="group aria-pressed:border-foreground aria-pressed:bg-secondary"
  >
    <Check className="hidden group-aria-pressed:block" aria-hidden="true" />
    {label}
  </Button>
)

export default ConsentBanner
