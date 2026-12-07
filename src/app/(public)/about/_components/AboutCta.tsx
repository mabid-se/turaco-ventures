import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { WHATSAPP_LINK } from '@/lib/constants'
import { ArrowRight } from 'lucide-react'

/** The closing call to action on amber (spec M1-02 AC-1): the quote form or WhatsApp. */
const AboutCta = () => (
  <section aria-labelledby="cta-title" className="bg-primary py-14 text-primary-foreground sm:py-16">
    <div className="mx-auto flex w-full max-w-page flex-col gap-8 px-gutter lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 id="cta-title" className="text-h2">
          Tell us where you want to go
        </h2>
        <p className="mt-3 max-w-lg text-lg">Send a quote request in about two minutes, or message us on WhatsApp.</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="inverse" size="lg">
          <QuoteLink opening={{}}>
            Request a quote <ArrowRight aria-hidden="true" />
          </QuoteLink>
        </Button>
        <Button asChild variant="whatsapp" size="lg">
          <a href={WHATSAPP_LINK}>
            <WhatsAppIcon />
            WhatsApp us
          </a>
        </Button>
      </div>
    </div>
  </section>
)

export default AboutCta
