import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { WHATSAPP_LINK } from '@/lib/constants'
import { ArrowRight, Route } from 'lucide-react'

/** "Somewhere else in mind?" (spec M1-03 AC-1): a custom trip through the quote form or WhatsApp. */
const CustomTripCta = () => (
  <section aria-labelledby="custom-title" className="bg-inverse bg-topo py-14 text-inverse-foreground sm:py-16">
    <div className="mx-auto flex w-full max-w-page flex-col gap-8 px-gutter lg:flex-row lg:items-center lg:justify-between">
      <div className="flex gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
          <Route className="size-6" aria-hidden="true" />
        </span>
        <div>
          <h2 id="custom-title" className="text-h2">
            Somewhere else in mind?
          </h2>
          <p className="mt-2 max-w-xl text-inverse-muted">
            We plan custom trips anywhere in Pakistan, with your dates, your group size and your budget.
          </p>
        </div>
      </div>
      <div className="grid gap-3 sm:flex sm:flex-wrap">
        <Button asChild size="lg">
          <QuoteLink opening={{}}>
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

export default CustomTripCta
