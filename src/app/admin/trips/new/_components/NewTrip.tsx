'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import AtAGlance from '@/app/admin/_components/FormPage/AtAGlance'
import { BackLink } from '@/app/admin/trips/[id]/_components/TripDetail'
import TripFields from '@/app/admin/trips/_components/TripFields'
import { useNewTripForm } from '@/hooks/use-trip-form'
import { TRIPS_PAGE_LINK } from '@/lib/auth'

/**
 * "Add trip" (spec M3-06 AC-3, mockup `m3-06` "new"): the Details form only. Once added, the toast says what comes next
 * and the trip's page opens with Photos.
 */
const NewTrip = () => {
  const router = useRouter()
  const add = useNewTripForm((trip) => {
    toast.success('Trip added', { description: 'Add photos, the itinerary and departures, then publish it.' })
    router.push(`${TRIPS_PAGE_LINK}/${trip.id}`)
  })

  return (
    <>
      <BackLink />
      <h1 className="mt-2 text-h2">Add trip</h1>
      <p className="mt-2 text-muted-foreground">
        Save the details first. Photos, the itinerary, the included lines and departures open after that. A new trip
        stays unpublished until you publish it.
      </p>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary="Nothing saved yet">
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Nothing saved yet. The highlights fill in once the details are saved.
          </p>
        </AtAGlance>
        <section
          aria-labelledby="new-trip-details"
          className="min-w-0 flex-1 rounded-2xl border bg-card text-card-foreground shadow-sm"
        >
          <div className="border-b px-5 py-4 sm:px-6">
            <h2 id="new-trip-details" className="font-sans text-lg font-semibold">
              Details
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">What the trip card and page show.</p>
          </div>
          <form noValidate onSubmit={add.submit} className="grid gap-5 p-5 sm:p-6">
            <TripFields form={add.form} />
            {add.failure && <FormAlert>{add.failure}</FormAlert>}
            <div className="flex justify-end gap-2 border-t pt-4">
              <Button asChild variant="ghost">
                <Link href={TRIPS_PAGE_LINK}>Cancel</Link>
              </Button>
              <Button type="submit" disabled={add.isPending} aria-busy={add.isPending || undefined}>
                {add.isPending ? 'Adding' : 'Add trip'}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </>
  )
}

export default NewTrip
