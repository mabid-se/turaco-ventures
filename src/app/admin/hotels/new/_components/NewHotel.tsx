'use client'

import { useRouter } from 'next/navigation'

import AddActions, { toastAdded } from '@/app/admin/_components/FormPage/AddActions'
import AtAGlance from '@/app/admin/_components/FormPage/AtAGlance'
import NewPhotosCard from '@/app/admin/_components/FormPage/NewPhotosCard'
import { BackLink } from '@/app/admin/hotels/[id]/_components/HotelDetail'
import HotelFields from '@/app/admin/hotels/_components/HotelFields'
import { useNewHotelForm } from '@/hooks/use-hotel-form'
import { hotelDetailKey } from '@/hooks/use-hotels'
import { useNewPhotos } from '@/hooks/use-photo-editor'
import { HOTELS_PAGE_LINK } from '@/lib/auth'

const FORM_ID = 'new-hotel-form'

/**
 * "Add hotel" (spec M3-04 AC-3, mockup `m3-04` "new"; photos since spec M7-14): Details and Photos. Once added, the
 * photos are saved to the new hotel, the toast says what comes next and the hotel's page opens with Room types and
 * rates.
 */
const NewHotel = () => {
  const router = useRouter()
  const photos = useNewPhotos('hotel', hotelDetailKey)
  const add = useNewHotelForm(async (hotel) => {
    const saved = await photos.saveTo(hotel.id)
    toastAdded(saved, {
      title: 'Hotel added',
      name: hotel.name,
      next: 'Add photos and a room type with a rate, then publish it.',
      withPhotos: (count) => `${count} saved. Add a room type with a rate, then publish it.`,
    })
    router.push(`${HOTELS_PAGE_LINK}/${hotel.slug}`)
  })

  return (
    <>
      <BackLink />
      <h1 className="mt-2 text-h2">Add hotel</h1>
      <p className="mt-2 text-muted-foreground">
        Add the details and photos. Room types and rates open after saving. A new hotel stays unpublished until you
        publish it.
      </p>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary="Nothing saved yet">
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Nothing saved yet. The highlights fill in once the details are saved.
          </p>
        </AtAGlance>
        <div className="grid min-w-0 flex-1 gap-6">
          <section
            aria-labelledby="new-hotel-details"
            className="rounded-2xl border bg-card text-card-foreground shadow-sm"
          >
            <div className="border-b px-5 py-4 sm:px-6">
              <h2 id="new-hotel-details" className="font-sans text-lg font-semibold">
                Details
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                What the hotel card shows, and the vendor behind it.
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
              <HotelFields form={add.form} />
            </form>
          </section>
          <NewPhotosCard kind="hotel" photos={photos} />
          <AddActions
            formId={FORM_ID}
            label="Add hotel"
            listLink={HOTELS_PAGE_LINK}
            failure={add.failure}
            isPending={add.isPending}
            photos={photos}
          />
        </div>
      </div>
    </>
  )
}

export default NewHotel
