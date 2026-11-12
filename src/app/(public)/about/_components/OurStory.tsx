import Image from 'next/image'

// Placeholder copy from the m1-11 mockup; the owner may change it at any time (spec M1-02 Decision 4).
const PARAGRAPHS = [
  'Turaco Ventures began with a few friends planning trips to Naran and Hunza for their own families and classmates. Word spread, the groups grew, and planning trips became our work.',
  'Today we run group departures in the season, plan custom trips for schools, families, couples and companies, and book hotels and transport for people who travel on their own.',
  'We travel the roads we sell. We know which hotels keep their promises, which drivers are careful, and when the Babusar Pass opens.',
]

/** "Our story" (spec M1-02 AC-1): three paragraphs and a captioned group photo, without the mockup's draft badge. */
const OurStory = () => (
  <section aria-labelledby="story-title" className="py-section">
    <div className="mx-auto grid w-full max-w-page items-center gap-10 px-gutter lg:grid-cols-2 lg:gap-14">
      <div>
        <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Our story</p>
        <h2 id="story-title" className="mt-2 text-h2">
          Started by travellers, for travellers
        </h2>
        <div className="mt-5 grid max-w-xl gap-4 text-muted-foreground">
          {PARAGRAPHS.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
      <figure>
        <Image
          src="/images/web/group-skardu.jpg"
          alt="A Turaco Ventures group of about 30 travellers at the Nanga Parbat viewpoint"
          width={1200}
          height={900}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="aspect-4/3 w-full rounded-2xl object-cover shadow-md"
        />
        <figcaption className="mt-3 text-sm text-muted-foreground">
          6-day Skardu group at the Nanga Parbat viewpoint, March 2026
        </figcaption>
      </figure>
    </div>
  </section>
)

export default OurStory
