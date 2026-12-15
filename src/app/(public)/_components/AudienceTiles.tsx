import LandingSection from '@/app/(public)/_components/LandingSection'
import { CUSTOM_TRIP_ITEM, TRIP_CATEGORY_ITEMS, type TripCategory } from '@/lib/constants'
import { ArrowRight, Briefcase, GraduationCap, Heart, House, type LucideIcon, Plane, Route, Users } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

// Placeholder photos (public/images/web) and icons per category, as in the m1-01 mockup.
const TILE_ART: Record<TripCategory, { photo: string; icon: LucideIcon }> = {
  students: { photo: '/images/web/group-campus.jpg', icon: GraduationCap },
  families: { photo: '/images/web/aud-families.jpg', icon: House },
  honeymoon: { photo: '/images/web/aud-honeymoon.jpg', icon: Heart },
  friends_and_solo: { photo: '/images/web/group-valley.jpg', icon: Users },
  corporate: { photo: '/images/web/aud-corporate.jpg', icon: Briefcase },
  visitors_from_abroad: { photo: '/images/web/aud-overseas.jpg', icon: Plane },
  custom: { photo: '/images/web/aud-custom.jpg', icon: Route },
}

const TILE = 'group relative flex items-end overflow-hidden rounded-2xl bg-inverse text-inverse-foreground'
const PHOTO = 'object-cover transition-transform duration-500 group-hover:scale-105'
const ICON = 'absolute top-3 left-3 grid size-10 place-items-center rounded-full bg-primary text-primary-foreground'

/**
 * "Who we travel with" (spec M1-01 AC-5): six category tiles and the wide custom trip tile. On the page background on
 * the home page, on the sand band on /about (spec M1-08 AC-1, mockups m1-01 and m1-11).
 */
const AudienceTiles = ({ tone = 'plain' }: { tone?: 'plain' | 'muted' }) => {
  const custom = TILE_ART.custom
  const CustomIcon = custom.icon

  return (
    <LandingSection
      id="audience"
      tone={tone}
      eyebrow="Who we travel with"
      title="Trips for every kind of traveller"
      aside={
        <p className="max-w-md text-muted-foreground">
          From class trips to honeymoons, and for travellers flying in from abroad.
        </p>
      }
    >
      <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {TRIP_CATEGORY_ITEMS.map((item) => {
          const { photo, icon: Icon } = TILE_ART[item.value]
          return (
            <li key={item.value}>
              <Link href={item.link} className={`${TILE} aspect-4/5`}>
                <Image src={photo} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className={PHOTO} />
                <span className="absolute inset-0 bg-linear-to-t from-inverse/95 via-inverse/35 to-transparent" />
                <span className={ICON}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="relative p-3 sm:p-5">
                  <span className="block font-heading text-lg leading-tight font-bold sm:text-xl">{item.name}</span>
                  <span className="mt-1 block text-xs text-inverse-foreground/85 sm:text-sm">{item.line}</span>
                </span>
              </Link>
            </li>
          )
        })}
        <li className="col-span-2">
          <Link href={CUSTOM_TRIP_ITEM.link} className={`${TILE} aspect-8/5 lg:aspect-auto lg:h-full`}>
            <Image src={custom.photo} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className={PHOTO} />
            <span className="absolute inset-0 bg-linear-to-tr from-inverse/95 via-inverse/50 to-transparent" />
            <span className={ICON}>
              <CustomIcon className="size-5" aria-hidden="true" />
            </span>
            <span className="relative grid max-w-md gap-3 p-4 sm:p-6">
              <span>
                <span className="block font-heading text-xl leading-tight font-bold sm:text-h3">
                  {CUSTOM_TRIP_ITEM.name}
                </span>
                <span className="mt-1 block text-sm text-inverse-foreground/85">{CUSTOM_TRIP_ITEM.line}</span>
              </span>
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                Plan my trip
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </span>
          </Link>
        </li>
      </ul>
    </LandingSection>
  )
}

export default AudienceTiles
