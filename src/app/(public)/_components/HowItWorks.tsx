import { Button } from '@/app/_components/ui/button'
import { REQUEST_QUOTE_PAGE_LINK } from '@/lib/constants'
import { ArrowRight, BedDouble, Bus, Flag, ShieldCheck, Utensils } from 'lucide-react'
import Link from 'next/link'

const STEPS = [
  {
    title: 'Tell us your plan',
    text: 'Where, when and how many. The quote form takes about two minutes and needs no account.',
  },
  {
    title: 'Get your quote on WhatsApp',
    text: 'Our team calls or messages you with hotels, transport and a clear price in PKR.',
  },
  {
    title: 'Pack your bags',
    text: 'Confirm your booking and travel with our guides. We handle the road, the rooms and the meals.',
  },
]

const INCLUDED = [
  { icon: Bus, text: 'Transport' },
  { icon: BedDouble, text: 'Hotel stays' },
  { icon: Utensils, text: 'Meals' },
  { icon: Flag, text: 'Tour guide' },
  { icon: ShieldCheck, text: 'First aid' },
]

/** "How it works" on the navy contour band (spec M1-01 AC-9). */
const HowItWorks = () => (
  <section aria-labelledby="how-title" className="bg-inverse bg-topo py-section text-inverse-foreground">
    <div className="mx-auto w-full max-w-page px-gutter">
      <p className="text-xs font-semibold tracking-eyebrow text-primary uppercase">How it works</p>
      <h2 id="how-title" className="mt-2 max-w-2xl text-h2">
        From first message to the mountains in three steps
      </h2>
      <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
        {STEPS.map((step, index) => (
          <li key={step.title} className="border-t border-inverse-foreground/20 pt-6">
            <span className="font-heading text-5xl font-bold text-primary tabular-nums">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-4 text-h3">{step.title}</h3>
            <p className="mt-2 text-inverse-muted">{step.text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-14 flex flex-col gap-6 rounded-2xl border border-inverse-foreground/15 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p id="included-title" className="font-semibold">
            Included on every group trip
          </p>
          <ul aria-labelledby="included-title" className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
            {INCLUDED.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 rounded-full bg-inverse-foreground/10 px-3 py-2">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <Button asChild size="lg" className="self-start lg:self-auto">
          <Link href={REQUEST_QUOTE_PAGE_LINK}>
            Start your quote <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </div>
  </section>
)

export default HowItWorks
