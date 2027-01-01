'use client'

import { useRouter } from 'next/navigation'

import AddActions, { toastAdded } from '@/app/admin/_components/FormPage/AddActions'
import AtAGlance from '@/app/admin/_components/FormPage/AtAGlance'
import NewPhotosCard from '@/app/admin/_components/FormPage/NewPhotosCard'
import { BackLink } from '@/app/admin/destinations/[id]/_components/DestinationDetail'
import DestinationFields from '@/app/admin/destinations/_components/DestinationFields'
import { useNewDestinationForm } from '@/hooks/use-destination-form'
import { destinationDetailKey } from '@/hooks/use-destinations'
import { useNewPhotos } from '@/hooks/use-photo-editor'
import { DESTINATIONS_PAGE_LINK } from '@/lib/auth'

const FORM_ID = 'new-destination-form'

/**
 * "Add destination" (spec M3-03 AC-4, mockup `m3-03` "new"; photos since spec M7-14): Details and Photos. Once
 * added, the photos are saved to the new destination, the toast says it is a draft and its page opens with Attractions.
 */
const NewDestination = () => {
  const router = useRouter()
  const photos = useNewPhotos('destination', destinationDetailKey)
  const add = useNewDestinationForm(async (destination) => {
    const saved = await photos.saveTo(destination.id)
    toastAdded(saved, {
      title: 'Destination added',
      name: destination.name,
      next: 'It is a draft. Add photos, then publish it.',
      withPhotos: (count) => `It is a draft with ${count}. Publish it when ready.`,
    })
    router.push(`${DESTINATIONS_PAGE_LINK}/${destination.slug}`)
  })

  return (
    <>
      <BackLink />
      <h1 className="mt-2 text-h2">Add destination</h1>
      <p className="mt-2 text-muted-foreground">
        Add the details and photos. Attractions open after saving. A new destination stays a draft until you publish it.
      </p>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary="Nothing saved yet">
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Nothing saved yet. The highlights fill in once the details are saved.
          </p>
        </AtAGlance>
        <div className="grid min-w-0 flex-1 gap-6">
          <section
            aria-labelledby="new-destination-details"
            className="rounded-2xl border bg-card text-card-foreground shadow-sm"
          >
            <div className="border-b px-5 py-4 sm:px-6">
              <h2 id="new-destination-details" className="font-sans text-lg font-semibold">
                Details
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">What the destination page shows.</p>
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
              <DestinationFields form={add.form} />
            </form>
          </section>
          <NewPhotosCard kind="destination" photos={photos} />
          <AddActions
            formId={FORM_ID}
            label="Add destination"
            listLink={DESTINATIONS_PAGE_LINK}
            failure={add.failure}
            isPending={add.isPending}
            photos={photos}
          />
        </div>
      </div>
    </>
  )
}

export default NewDestination
