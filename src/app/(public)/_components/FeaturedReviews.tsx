import Stars from '@/app/_components/shared/Stars'
import { getFeaturedReviews } from '@/lib/api/public'
import { tripDetailLink } from '@/lib/constants'
import { formatMonth } from '@/lib/format/formatMonth'
import Image from 'next/image'
import Link from 'next/link'

/**
 * "Travellers say" on the landing page (spec M5-09 AC-8, AC-9, mockup `m1-01`): the two newest featured reviews with
 * the group photo. Without featured reviews, or when the call fails, the section is left out.
 */
const FeaturedReviews = async () => {
  const reviews = await getFeaturedReviews()
  if (!reviews?.length) return null

  return (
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
          <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Travellers say</p>
          <h2 id="reviews-title" className="mt-2 text-h2">
            Groups come back with stories, not complaints
          </h2>
          <ul className="mt-8 grid gap-4">
            {reviews.map((review) => (
              <li
                key={review.id}
                className="rounded-xl border bg-card p-5 text-card-foreground shadow-sm transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
              >
                <Stars rating={review.rating} />
                <blockquote className="mt-3">{`"${review.text}"`}</blockquote>
                <p className="mt-3 text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">{review.author.displayName}</span>
                  {review.author.city && `, ${review.author.city}`}
                  {review.trip && ' · '}
                  {review.trip && (
                    <Link
                      href={`${tripDetailLink(review.trip.slug)}#reviews`}
                      className="font-semibold text-foreground underline-offset-4 hover:underline"
                    >
                      {review.trip.title}
                    </Link>
                  )}
                  {review.travelMonth && `, ${formatMonth(review.travelMonth)}`}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export default FeaturedReviews
