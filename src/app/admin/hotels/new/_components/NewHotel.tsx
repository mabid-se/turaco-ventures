'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import AtAGlance from '@/app/admin/_components/FormPage/AtAGlance'
import { BackLink } from '@/app/admin/hotels/[id]/_components/HotelDetail'
import HotelFields from '@/app/admin/hotels/_components/HotelFields'
import { useNewHotelForm } from '@/hooks/use-hotel-form'
import { HOTELS_PAGE_LINK } from '@/lib/auth'

/**
 * "Add hotel" (spec M3-04 AC-3, mockup `m3-04` "new"): the Details form only. Once added, the toast says what comes
 * next and the hotel's page opens with Photos and Room types and rates.
 */
const NewHotel = () => {
  const router = useRouter()
  const add = useNewHotelForm((hotel) => {
    toast.success('Hotel added', { description: 'Add photos and a room type with a rate, then publish it.' })
    router.push(`${HOTELS_PAGE_LINK}/${hotel.id}`)
  })

  return (
    <>
      <BackLink />
      <h1 className="mt-2 text-h2">Add hotel</h1>
      <p className="mt-2 text-muted-foreground">
        Save the details first. Photos, room types and rates open after that. A new hotel stays unpublished until you
        publish it.
      </p>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary="Nothing saved yet">
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Nothing saved yet. The highlights fill in once the details are saved.
          </p>
        </AtAGlance>
        <section
          aria-labelledby="new-hotel-details"
          className="min-w-0 flex-1 rounded-2xl border bg-card text-card-foreground shadow-sm"
        >
          <div className="border-b px-5 py-4 sm:px-6">
            <h2 id="new-hotel-details" className="font-sans text-lg font-semibold">
              Details
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">What the hotel card shows, and the vendor behind it.</p>
          </div>
          <form noValidate onSubmit={add.submit} className="grid gap-5 p-5 sm:p-6">
            <HotelFields form={add.form} />
            {add.failure && <FormAlert>{add.failure}</FormAlert>}
            <div className="flex justify-end gap-2 border-t pt-4">
              <Button asChild variant="ghost">
                <Link href={HOTELS_PAGE_LINK}>Cancel</Link>
              </Button>
              <Button type="submit" disabled={add.isPending} aria-busy={add.isPending || undefined}>
                {add.isPending ? 'Adding' : 'Add hotel'}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </>
  )
}

export default NewHotel
