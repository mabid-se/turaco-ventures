'use client'

import { useRouter } from 'next/navigation'

import AddActions, { toastAdded } from '@/app/admin/_components/FormPage/AddActions'
import AtAGlance from '@/app/admin/_components/FormPage/AtAGlance'
import NewPhotosCard from '@/app/admin/_components/FormPage/NewPhotosCard'
import { BackLink } from '@/app/admin/trips/[id]/_components/TripDetail'
import TripFields from '@/app/admin/trips/_components/TripFields'
import { useNewTripForm } from '@/hooks/use-trip-form'
import { tripDetailKey } from '@/hooks/use-admin-trips'
import { useNewPhotos } from '@/hooks/use-photo-editor'
import { TRIPS_PAGE_LINK } from '@/lib/auth'

const FORM_ID = 'new-trip-form'

/**
 * "Add trip" (spec M3-06 AC-3, mockup `m3-06` "new"; photos since spec M7-14): Details and Photos. Once added, the
 * photos are saved to the new trip, the toast says what comes next and the trip's page opens.
 */
const NewTrip = () => {
  const router = useRouter()
  const photos = useNewPhotos('trip', tripDetailKey)
  const add = useNewTripForm(async (trip) => {
    const saved = await photos.saveTo(trip.id)
    toastAdded(saved, {
      title: 'Trip added',
      name: trip.title,
      next: 'Add photos, the itinerary and departures, then publish it.',
      withPhotos: (count) => `${count} saved. Add the itinerary and departures, then publish it.`,
    })
    router.push(`${TRIPS_PAGE_LINK}/${trip.slug}`)
  })

  return (
    <>
      <BackLink />
      <h1 className="mt-2 text-h2">Add trip</h1>
      <p className="mt-2 text-muted-foreground">
        Add the details and photos. The itinerary, the included lines and departures open after saving. A new trip stays
        unpublished until you publish it.
      </p>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary="Nothing saved yet">
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Nothing saved yet. The highlights fill in once the details are saved.
          </p>
        </AtAGlance>
        <div className="grid min-w-0 flex-1 gap-6">
          <section
            aria-labelledby="new-trip-details"
            className="rounded-2xl border bg-card text-card-foreground shadow-sm"
          >
            <div className="border-b px-5 py-4 sm:px-6">
              <h2 id="new-trip-details" className="font-sans text-lg font-semibold">
                Details
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">What the trip card and page show.</p>
            </div>
            <form
              id={FORM_ID}
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                void photos.send(add)
              }}
              className="grid gap-5 p-5 sm:p-6"
            >
              <TripFields form={add.form} />
            </form>
          </section>
          <NewPhotosCard kind="trip" photos={photos} />
          <AddActions
            formId={FORM_ID}
            label="Add trip"
            listLink={TRIPS_PAGE_LINK}
            failure={add.failure}
            isPending={add.isPending}
            photos={photos}
          />
        </div>
      </div>
    </>
  )
}

export default NewTrip
