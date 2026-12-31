'use client'

import { useRouter } from 'next/navigation'

import AddActions, { toastAdded } from '@/app/admin/_components/FormPage/AddActions'
import AtAGlance from '@/app/admin/_components/FormPage/AtAGlance'
import NewPhotosCard from '@/app/admin/_components/FormPage/NewPhotosCard'
import { BackLink } from '@/app/admin/transport/[id]/_components/VehicleDetail'
import VehicleFields from '@/app/admin/transport/_components/VehicleFields'
import { useNewVehicleForm } from '@/hooks/use-vehicle-form'
import { vehicleDetailKey } from '@/hooks/use-vehicles'
import { useNewPhotos } from '@/hooks/use-photo-editor'
import { TRANSPORT_PAGE_LINK } from '@/lib/auth'

const FORM_ID = 'new-vehicle-form'

/**
 * "Add vehicle" (spec M3-05 AC-3, mockup `m3-05` "new"; photos since spec M7-14): Details and Photos. Once added,
 * the photos are saved to the new vehicle, the toast says what comes next and its page opens with Day rates.
 */
const NewVehicle = () => {
  const router = useRouter()
  const photos = useNewPhotos('vehicle', vehicleDetailKey)
  const add = useNewVehicleForm(async (vehicle) => {
    const saved = await photos.saveTo(vehicle.id)
    toastAdded(saved, {
      title: 'Vehicle added',
      name: vehicle.name,
      next: 'Add photos and a day rate, then publish it.',
      withPhotos: (count) => `${count} saved. Add a day rate, then publish it.`,
    })
    router.push(`${TRANSPORT_PAGE_LINK}/${vehicle.slug}`)
  })

  return (
    <>
      <BackLink />
      <h1 className="mt-2 text-h2">Add vehicle</h1>
      <p className="mt-2 text-muted-foreground">
        Add the details and photos. Day rates open after saving. A new vehicle stays unpublished until you publish it.
      </p>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary="Nothing saved yet">
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Nothing saved yet. The highlights fill in once the details are saved.
          </p>
        </AtAGlance>
        <div className="grid min-w-0 flex-1 gap-6">
          <section
            aria-labelledby="new-vehicle-details"
            className="rounded-2xl border bg-card text-card-foreground shadow-sm"
          >
            <div className="border-b px-5 py-4 sm:px-6">
              <h2 id="new-vehicle-details" className="font-sans text-lg font-semibold">
                Details
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                What the vehicle card shows, and the vendor behind it.
              </p>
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
              <VehicleFields form={add.form} />
            </form>
          </section>
          <NewPhotosCard kind="vehicle" photos={photos} />
          <AddActions
            formId={FORM_ID}
            label="Add vehicle"
            listLink={TRANSPORT_PAGE_LINK}
            failure={add.failure}
            isPending={add.isPending}
            photos={photos}
          />
        </div>
      </div>
    </>
  )
}

export default NewVehicle
