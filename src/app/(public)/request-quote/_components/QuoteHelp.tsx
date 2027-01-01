import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { CALL_LINK, CALL_NUMBER, WHATSAPP_LINK, WHATSAPP_NUMBER } from '@/lib/constants'
import { Phone } from 'lucide-react'

const NEXT_STEPS = [
  { title: 'We read your request', line: 'A real person, not a bot.' },
  { title: 'We check hotels and transport', line: 'For your dates and group size.' },
  { title: 'You get a quote in PKR', line: 'On WhatsApp or by phone. No payment until you confirm.' },
]

const CARD = 'rounded-xl border bg-card p-5 text-card-foreground shadow-sm'

/**
 * The help column next to the quote form (spec M1-06 AC-1, mockup m1-08): what happens next, and WhatsApp or a call
 * for visitors who prefer to talk. +92 330 5978097 is the only tel: link (spec M1-01 AC-10).
 */
const QuoteHelp = () => (
  <aside aria-label="Help" className="grid content-start gap-5 lg:sticky lg:top-header-offset lg:self-start">
    <div className={CARD}>
      <h2 className="text-h3">What happens next</h2>
      <ol className="mt-4 grid gap-4">
        {NEXT_STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold">
              {index + 1}
            </span>
            <span className="text-sm">
              <span className="block font-semibold">{step.title}</span>
              {step.line}
            </span>
          </li>
        ))}
      </ol>
    </div>
    <div className={CARD}>
      <h2 className="text-h3">Prefer to talk?</h2>
      <div className="mt-4 grid gap-2">
        <Button asChild variant="whatsapp" className="w-full">
          <a href={WHATSAPP_LINK}>
            <WhatsAppIcon className="size-4" />
            <span className="select-text">{`WhatsApp ${WHATSAPP_NUMBER}`}</span>
          </a>
        </Button>
        <Button asChild variant="outline" className="w-full">
          <a href={CALL_LINK}>
            <Phone aria-hidden="true" />
            <span className="select-text">{`Call ${CALL_NUMBER}`}</span>
          </a>
        </Button>
      </div>
    </div>
  </aside>
)

export default QuoteHelp
