import type { Destination } from '@/app/(public)/destinations/[slug]/_components/DestinationHero'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { isAllowedImageUrl, splitParagraphs } from '@/lib/utils'
import { Lightbulb, Mountain } from 'lucide-react'
import type { ReactNode } from 'react'

type SectionProps = { id: string; eyebrow: string; title: string; children: ReactNode }

const Section = ({ id, eyebrow, title, children }: SectionProps) => (
  <section aria-labelledby={id}>
    <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">{eyebrow}</p>
    <h2 id={id} className="mt-2 text-h2">
      {title}
    </h2>
    {children}
  </section>
)

type Attraction = Destination['attractions'][number]

/** The attraction's photo when it has one on an allowed host, otherwise the mockup's mountain icon. */
const AttractionMark = ({ attraction }: { attraction: Attraction }) => {
  const imageUrl = attraction.imageUrl ?? null
  if (isAllowedImageUrl(imageUrl)) {
    return (
      <span className="relative size-12 shrink-0 overflow-hidden rounded-full">
        <RemotePhoto src={imageUrl} alt={attraction.name} sizes="3rem" />
      </span>
    )
  }
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
      <Mountain className="size-5" aria-hidden="true" />
    </span>
  )
}

/** About, attractions in staff order and travel tips (spec M1-03 AC-6); an empty list hides its section. */
const DestinationAbout = ({ destination }: { destination: Destination }) => (
  <div className="grid content-start gap-14">
    <Section id="about-title" eyebrow="About" title={`About ${destination.name}`}>
      <div className="mt-5 grid max-w-2xl gap-4 text-lg">
        {splitParagraphs(destination.description).map((paragraph) => (
          <p key={paragraph} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
      </div>
    </Section>
    {destination.attractions.length > 0 && (
      <Section id="attractions-title" eyebrow="What to see" title="Attractions">
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {destination.attractions.map((attraction) => (
            <li
              key={attraction.id}
              className="flex gap-4 rounded-xl border bg-card p-5 text-card-foreground shadow-sm sm:odd:last:col-span-2"
            >
              <AttractionMark attraction={attraction} />
              <div>
                <h3 className="text-h3">{attraction.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{attraction.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    )}
    {destination.travelTips.length > 0 && (
      <Section id="tips-title" eyebrow="Good to know" title="Travel tips">
        <ul className="mt-6 grid gap-3">
          {destination.travelTips.map((tip) => (
            <li key={tip} className="flex gap-3">
              <Lightbulb className="mt-1 size-5 shrink-0 text-info" aria-hidden="true" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </Section>
    )}
  </div>
)

export default DestinationAbout
