import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import type { QuickQuoteOpening } from '@/lib/quick-quote'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { WHATSAPP_LINK } from '@/lib/constants'
import { ArrowRight } from 'lucide-react'

type ListingCtaProps = { title: string; text: string; opening: QuickQuoteOpening }

/** The navy call to action that ends the hotels and transport pages (spec M1-05 AC-1, AC-3). */
const ListingCta = ({ title, text, opening }: ListingCtaProps) => (
  <section aria-labelledby="cta-title" className="bg-inverse bg-topo py-14 text-inverse-foreground sm:py-16">
    <div className="mx-auto flex w-full max-w-page flex-col gap-8 px-gutter lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 id="cta-title" className="text-h2">
          {title}
        </h2>
        <p className="mt-2 max-w-xl text-inverse-muted">{text}</p>
      </div>
      <div className="grid gap-3 sm:flex sm:flex-wrap">
        <Button asChild size="lg">
          <QuoteLink opening={opening}>
            Request a quote <ArrowRight aria-hidden="true" />
          </QuoteLink>
        </Button>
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

export default ListingCta
