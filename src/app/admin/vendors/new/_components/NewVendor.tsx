'use client'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import AtAGlance from '@/app/admin/_components/FormPage/AtAGlance'
import VendorFields from '@/app/admin/vendors/_components/VendorFields'
import { useNewVendorForm } from '@/hooks/use-vendor-form'
import { VENDORS_PAGE_LINK } from '@/lib/auth'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

/**
 * "Add vendor" (spec M3-02 AC-8, mockup `m3-02` "new"): the Details form only. Once added, the toast names the new
 * code and the vendor's page opens with its other sections.
 */
const NewVendor = () => {
  const router = useRouter()
  const add = useNewVendorForm((vendor) => {
    toast.success('Vendor added', { description: `${vendor.code} is ready.` })
    router.push(`${VENDORS_PAGE_LINK}/${vendor.code}`)
  })

  return (
    <>
      <Link
        href={VENDORS_PAGE_LINK}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Vendors
      </Link>
      <h1 className="mt-2 text-h2">Add vendor</h1>
      <p className="mt-2 text-muted-foreground">
        Save the details first. The vendor gets its code (such as TVN-043) and the other sections open.
      </p>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary="Nothing saved yet">
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Nothing saved yet. The code and highlights appear once the vendor is added.
          </p>
        </AtAGlance>
        <section
          aria-labelledby="new-vendor-details"
          className="min-w-0 flex-1 rounded-2xl border bg-card text-card-foreground shadow-sm"
        >
          <div className="border-b px-5 py-4 sm:px-6">
            <h2 id="new-vendor-details" className="font-sans text-lg font-semibold">
              Details
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">How we reach this vendor. Only the team sees them.</p>
          </div>
          <form noValidate onSubmit={add.submit} className="grid gap-5 p-5 sm:p-6">
            <VendorFields form={add.form} />
            {add.failure && <FormAlert>{add.failure}</FormAlert>}
            <div className="flex justify-end gap-2 border-t pt-4">
              <Button asChild variant="ghost">
                <Link href={VENDORS_PAGE_LINK}>Cancel</Link>
              </Button>
              <Button type="submit" disabled={add.isPending} aria-busy={add.isPending || undefined}>
                {add.isPending ? 'Adding' : 'Add vendor'}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </>
  )
}

export default NewVendor
