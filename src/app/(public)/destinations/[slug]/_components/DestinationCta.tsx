import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { WHATSAPP_LINK, quoteLink } from '@/lib/constants'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

/** "Planning <name> for your group?" (spec M1-03 AC-9): the closing quote and WhatsApp call to action. */
const DestinationCta = ({ name, slug }: { name: string; slug: string }) => (
  <section aria-labelledby="cta-title" className="bg-inverse bg-topo py-14 text-inverse-foreground sm:py-16">
    <div className="mx-auto flex w-full max-w-page flex-col gap-8 px-gutter lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 id="cta-title" className="text-h2">
          {`Planning ${name} for your group?`}
        </h2>
        <p className="mt-2 max-w-xl text-inverse-muted">
          Schools, families, offices and friends. Tell us the dates and the number of people, and we send hotels,
          transport and a price in PKR.
        </p>
      </div>
      <div className="grid gap-3 sm:flex sm:flex-wrap">
        <Button asChild size="lg">
          <Link href={quoteLink({ need: 'trip', destination: slug })}>
            Request a quote <ArrowRight aria-hidden="true" />
          </Link>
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

export default DestinationCta
