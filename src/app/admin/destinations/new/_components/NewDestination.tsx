'use client'

import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import AtAGlance from '@/app/admin/_components/FormPage/AtAGlance'
import { BackLink } from '@/app/admin/destinations/[id]/_components/DestinationDetail'
import DestinationFields from '@/app/admin/destinations/_components/DestinationFields'
import { useNewDestinationForm } from '@/hooks/use-destination-form'
import { DESTINATIONS_PAGE_LINK } from '@/lib/auth'
import Link from 'next/link'

/**
 * "Add destination" (spec M3-03 AC-4, mockup `m3-03` "new"): the Details form only. Once added, the toast says it is
 * a draft and the destination's page opens with Photos and Attractions.
 */
const NewDestination = () => {
  const router = useRouter()
  const add = useNewDestinationForm((destination) => {
    toast.success('Destination added', { description: 'It is a draft. Add photos, then publish it.' })
    router.push(`${DESTINATIONS_PAGE_LINK}/${destination.id}`)
  })

  return (
    <>
      <BackLink />
      <h1 className="mt-2 text-h2">Add destination</h1>
      <p className="mt-2 text-muted-foreground">
        Save the details first. Photos and attractions open after that. A new destination stays a draft until you
        publish it.
      </p>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary="Nothing saved yet">
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Nothing saved yet. The highlights fill in once the details are saved.
          </p>
        </AtAGlance>
        <section
          aria-labelledby="new-destination-details"
          className="min-w-0 flex-1 rounded-2xl border bg-card text-card-foreground shadow-sm"
        >
          <div className="border-b px-5 py-4 sm:px-6">
            <h2 id="new-destination-details" className="font-sans text-lg font-semibold">
              Details
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">What the destination page shows.</p>
          </div>
          <form noValidate onSubmit={add.submit} className="grid gap-5 p-5 sm:p-6">
            <DestinationFields form={add.form} />
            {add.failure && <FormAlert>{add.failure}</FormAlert>}
            <div className="flex justify-end gap-2 border-t pt-4">
              <Button asChild variant="ghost">
                <Link href={DESTINATIONS_PAGE_LINK}>Cancel</Link>
              </Button>
              <Button type="submit" disabled={add.isPending} aria-busy={add.isPending || undefined}>
                {add.isPending ? 'Adding' : 'Add destination'}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </>
  )
}

export default NewDestination
