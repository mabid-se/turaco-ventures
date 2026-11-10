import { Badge } from '@/app/_components/ui/badge'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { Star } from 'lucide-react'
import Image from 'next/image'

// Sample reviews (marked as such) until customer reviews arrive in M5 (M1 milestone note).
const REVIEWS = [
  {
    quote:
      'We took 42 students to Naran. The team stayed with us the whole time and every parent got updates on WhatsApp.',
    name: 'Imran Qureshi',
    role: 'school teacher',
    trip: 'Naran trip',
    date: '2026-06-12',
  },
  {
    quote:
      'Clean hotel, a careful driver and a guide who knew every stop in Neelum. Our kids still talk about Arang Kel.',
    name: 'Ayesha Khan',
    role: 'family of five',
    trip: 'Neelum Valley',
    date: '2026-08-06',
  },
]

/** "Travellers say" with the group photo (spec M1-01 AC-9). */
const SampleReviews = () => (
  <section aria-labelledby="reviews-title" className="py-section">
    <div className="mx-auto grid w-full max-w-page items-center gap-10 px-gutter lg:grid-cols-feature lg:gap-14">
      <figure>
        <div className="relative aspect-4/3 overflow-hidden rounded-2xl shadow-md">
          <Image
            src="/images/web/group-skardu.jpg"
            alt="A Turaco Ventures group of about 30 travellers at the Nanga Parbat viewpoint"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <figcaption className="mt-3 text-sm text-muted-foreground">
          6-day Skardu group at the Nanga Parbat viewpoint, March 2026
        </figcaption>
      </figure>
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Travellers say</p>
          <Badge variant="outline">Sample reviews</Badge>
        </div>
        <h2 id="reviews-title" className="mt-2 text-h2">
          Groups come back with stories, not complaints
        </h2>
        <ul className="mt-8 grid gap-4">
          {REVIEWS.map((review) => (
            <li key={review.name} className="rounded-xl border bg-card p-5 text-card-foreground shadow-sm">
              <p role="img" aria-label="5 out of 5 stars" className="flex gap-0.5 text-primary">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="size-4 fill-current" aria-hidden="true" />
                ))}
              </p>
              <blockquote className="mt-3">{`"${review.quote}"`}</blockquote>
              <p className="mt-3 text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{review.name}</span>
                {`, ${review.role} · ${review.trip}, ${formatCalendarDate(review.date)}`}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
)

export default SampleReviews
