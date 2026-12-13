import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { WHATSAPP_LINK } from '@/lib/constants'
import type { ReactNode } from 'react'

type MessageBandProps = { eyebrow?: string; title: string; message: string; action: ReactNode }

/**
 * The navy band for a page that is missing or failed to load (spec M1-03 AC-10, M1-04 AC-9), with WhatsApp. The
 * eyebrow ("Error 404") sits above the title on the site-wide 404 (spec M7-04 AC-1).
 */
const MessageBand = ({ eyebrow, title, message, action }: MessageBandProps) => (
  <section aria-labelledby="page-title" className="bg-inverse bg-topo text-inverse-foreground">
    <div className="mx-auto w-full max-w-page px-gutter pt-32 pb-16 lg:pt-40 lg:pb-24">
      {eyebrow && <p className="mb-2 text-xs font-semibold tracking-eyebrow text-primary uppercase">{eyebrow}</p>}
      <h1 id="page-title" className="max-w-3xl text-h1 font-bold">
        {title}
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-inverse-foreground/90">{message}</p>
      <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
        {action}
        <Button asChild variant="outline-inverse" size="lg">
          <a href={WHATSAPP_LINK}>
            <WhatsAppIcon />
            Ask on WhatsApp
          </a>
        </Button>
      </div>
    </div>
  </section>
)

export default MessageBand
