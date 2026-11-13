import { CUSTOM_TRIP_ITEM } from '@/lib/constants'
import { ArrowRight, Route } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

/** The custom trip tile after the last trip (spec M1-04 AC-2, mockup m1-04): it suits every traveller. */
const CustomTripTile = () => (
  <Link
    href={CUSTOM_TRIP_ITEM.link}
    className="group relative flex h-full min-h-96 items-end overflow-hidden rounded-2xl bg-inverse text-inverse-foreground shadow-sm"
  >
    <Image
      src="/images/web/aud-custom.jpg"
      alt=""
      fill
      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      className="object-cover transition-transform duration-500 group-hover:scale-105"
    />
    <span className="absolute inset-0 bg-linear-to-t from-inverse/95 via-inverse/55 to-inverse/10" />
    <span className="absolute top-4 left-4 grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
      <Route className="size-5" aria-hidden="true" />
    </span>
    <span className="relative grid gap-4 p-5 sm:p-6">
      <span>
        <span className="block font-heading text-h3 font-bold">{CUSTOM_TRIP_ITEM.name}</span>
        <span className="mt-2 block text-sm text-inverse-foreground/85">
          Not seeing your plan? Your dates, your budget, your route. Tell us where you want to go and we plan the rest.
        </span>
      </span>
      <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
        Plan my trip
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </span>
  </Link>
)

export default CustomTripTile
