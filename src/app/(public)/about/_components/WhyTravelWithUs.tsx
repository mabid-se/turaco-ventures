import { BedDouble, ClipboardList, Flag, type LucideIcon, MessageSquare, ShieldCheck, Users } from 'lucide-react'

// Placeholder copy from the m1-11 mockup; the owner may change it at any time (spec M1-02 Decision 4).
const REASONS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: MessageSquare,
    title: 'A real person on WhatsApp',
    text: 'You talk to our team before and during the trip. On school trips, parents get updates too.',
  },
  {
    icon: ClipboardList,
    title: 'Clear prices in PKR',
    text: 'One price that says what is included. No payment until you confirm.',
  },
  {
    icon: Flag,
    title: 'Guides who know the way',
    text: 'Our guides travel these valleys every season and know every stop.',
  },
  {
    icon: ShieldCheck,
    title: 'Safety first',
    text: 'Careful drivers, 4x4 jeeps for rough roads and first aid on every group trip.',
  },
  {
    icon: BedDouble,
    title: 'Hotels we know',
    text: 'We book hotels we have stayed in, for the room and the price we promised.',
  },
  {
    icon: Users,
    title: 'Groups of every size',
    text: 'From a couple to a school group of 40, with the right vehicles and rooms.',
  },
]

/** "Why travel with us" on the navy contour band (spec M1-02 AC-1): six reasons. */
const WhyTravelWithUs = () => (
  <section aria-labelledby="why-title" className="bg-inverse bg-topo py-section text-inverse-foreground">
    <div className="mx-auto w-full max-w-page px-gutter">
      <p className="text-xs font-semibold tracking-eyebrow text-primary uppercase">Why travel with us</p>
      <h2 id="why-title" className="mt-2 max-w-2xl text-h2">
        A small team that knows the north
      </h2>
      <ul className="mt-12 grid gap-10 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
        {REASONS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="border-t border-inverse-foreground/20 pt-6">
            <Icon className="size-7 text-primary" aria-hidden="true" />
            <h3 className="mt-4 text-h3">{title}</h3>
            <p className="mt-2 text-inverse-muted">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
)

export default WhyTravelWithUs
