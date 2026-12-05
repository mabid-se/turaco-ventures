'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import AtAGlance from '@/app/admin/_components/FormPage/AtAGlance'
import { BackLink } from '@/app/admin/transport/[id]/_components/VehicleDetail'
import VehicleFields from '@/app/admin/transport/_components/VehicleFields'
import { useNewVehicleForm } from '@/hooks/use-vehicle-form'
import { TRANSPORT_PAGE_LINK } from '@/lib/auth'

/**
 * "Add vehicle" (spec M3-05 AC-3, mockup `m3-05` "new"): the Details form only. Once added, the toast says what comes
 * next and the vehicle's page opens with Photos and Day rates.
 */
const NewVehicle = () => {
  const router = useRouter()
  const add = useNewVehicleForm((vehicle) => {
    toast.success('Vehicle added', { description: 'Add photos and a day rate, then publish it.' })
    router.push(`${TRANSPORT_PAGE_LINK}/${vehicle.id}`)
  })

  return (
    <>
      <BackLink />
      <h1 className="mt-2 text-h2">Add vehicle</h1>
      <p className="mt-2 text-muted-foreground">
        Save the details first. Photos and day rates open after that. A new vehicle stays unpublished until you publish
        it.
      </p>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary="Nothing saved yet">
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Nothing saved yet. The highlights fill in once the details are saved.
          </p>
        </AtAGlance>
        <section
          aria-labelledby="new-vehicle-details"
          className="min-w-0 flex-1 rounded-2xl border bg-card text-card-foreground shadow-sm"
        >
          <div className="border-b px-5 py-4 sm:px-6">
            <h2 id="new-vehicle-details" className="font-sans text-lg font-semibold">
              Details
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              What the vehicle card shows, and the vendor behind it.
            </p>
          </div>
          <form noValidate onSubmit={add.submit} className="grid gap-5 p-5 sm:p-6">
            <VehicleFields form={add.form} />
            {add.failure && <FormAlert>{add.failure}</FormAlert>}
            <div className="flex justify-end gap-2 border-t pt-4">
              <Button asChild variant="ghost">
                <Link href={TRANSPORT_PAGE_LINK}>Cancel</Link>
              </Button>
              <Button type="submit" disabled={add.isPending} aria-busy={add.isPending || undefined}>
                {add.isPending ? 'Adding' : 'Add vehicle'}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </>
  )
}

export default NewVehicle
