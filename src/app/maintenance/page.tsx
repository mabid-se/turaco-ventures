import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { CALL_LINK, CALL_NUMBER, LOGO_ON_DARK, SITE_NAME, WHATSAPP_LINK, WHATSAPP_NUMBER } from '@/lib/constants'
import { isMaintenanceOn } from '@/lib/utils'
import { Phone, Wrench } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'

const PHOTO = '/images/web/hero-hunza.jpg'

// Read the setting on every request, never at build time (spec M7-04 AC-8).
export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: `Back soon | ${SITE_NAME}`, robots: { index: false, follow: false } }

/**
 * The maintenance page (spec M7-04 AC-6, AC-7, mockup m7-01). With `MAINTENANCE_MODE=on` the proxy shows it for every
 * page with 503; with it off this address answers 404 (AC-8). No links into the site: every page would show this again.
 */
const MaintenancePage = () => {
  if (!isMaintenanceOn()) notFound()

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-inverse text-inverse-foreground">
      <Image src={PHOTO} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
      <span className="absolute inset-0 -z-10 bg-linear-to-t from-inverse via-inverse/80 to-inverse/55" />
      <div className="mx-auto flex h-header w-full max-w-page items-center gap-3 px-gutter">
        <Image src={LOGO_ON_DARK} alt="" width={51} height={44} className="h-11 w-auto" />
        <span className="font-heading text-lg font-semibold">{SITE_NAME}</span>
      </div>
      <main
        id="main"
        className="mx-auto flex w-full max-w-page flex-1 flex-col justify-center px-gutter pt-8 pb-20 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
      >
        <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground">
          <Wrench aria-hidden="true" className="size-6" />
        </span>
        <p className="mt-6 text-xs font-semibold tracking-eyebrow text-primary uppercase">Planned maintenance</p>
        <h1 className="mt-2 max-w-3xl text-h1 font-bold">We are making a few improvements</h1>
        <p className="mt-4 max-w-2xl text-lg text-inverse-foreground/90">
          Please check back soon. Our team is still here: message us on WhatsApp or give us a call.
        </p>
        <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
          <Button asChild variant="whatsapp" size="lg">
            <a href={WHATSAPP_LINK}>
              <WhatsAppIcon />
              WhatsApp {WHATSAPP_NUMBER}
            </a>
          </Button>
          <Button asChild variant="outline-inverse" size="lg">
            <a href={CALL_LINK}>
              <Phone aria-hidden="true" />
              Call or WhatsApp {CALL_NUMBER}
            </a>
          </Button>
        </div>
      </main>
    </div>
  )
}

export default MaintenancePage
