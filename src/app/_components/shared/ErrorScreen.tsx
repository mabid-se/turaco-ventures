import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { HOME_PAGE_LINK, LOGO_LIGHT, LOGO_ON_DARK, SITE_NAME, WHATSAPP_LINK } from '@/lib/constants'
import { CircleAlert, House, RotateCw } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

type ErrorScreenProps = { onRetry: () => void }

/**
 * "Something went wrong on our side" (spec M7-04 AC-4, AC-5, mockup m7-01): the logo only, no site header, because it
 * also shows for `/admin` and `/account`. Used by the root error page and by the fallback for a broken root layout.
 */
const ErrorScreen = ({ onRetry }: ErrorScreenProps) => (
  <div className="flex min-h-dvh flex-col bg-background text-foreground">
    <div className="mx-auto flex h-header w-full max-w-page items-center px-gutter">
      <Link
        href={HOME_PAGE_LINK}
        aria-label={`${SITE_NAME}, home`}
        className="flex min-h-11 items-center gap-3 rounded-lg"
      >
        {/* The artwork is 1460 x 1257 px; 51 x 44 keeps that ratio at h-11. */}
        <Image src={LOGO_LIGHT} alt="" width={51} height={44} className="h-11 w-auto dark:hidden" />
        <Image src={LOGO_ON_DARK} alt="" width={51} height={44} className="hidden h-11 w-auto dark:block" />
        <span className="font-heading text-lg font-semibold">{SITE_NAME}</span>
      </Link>
    </div>
    <main id="main" className="flex flex-1 items-center justify-center px-4 pt-8 pb-24">
      <div className="flex max-w-xl flex-col items-center text-center transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
        <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
          <CircleAlert aria-hidden="true" className="size-7" />
        </span>
        <h1 className="mt-5 text-h2">Something went wrong on our side</h1>
        <p className="mt-3 text-muted-foreground">
          It is not you. Please try again; if it keeps happening, message us on WhatsApp and we will help.
        </p>
        <div className="mt-8 grid w-full gap-3 sm:flex sm:w-auto sm:flex-wrap sm:justify-center">
          <Button type="button" size="lg" onClick={() => onRetry()}>
            <RotateCw aria-hidden="true" />
            Try again
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href={HOME_PAGE_LINK}>
              <House aria-hidden="true" />
              Home
            </Link>
          </Button>
          <Button asChild variant="whatsapp" size="lg">
            <a href={WHATSAPP_LINK}>
              <WhatsAppIcon />
              WhatsApp us
            </a>
          </Button>
        </div>
      </div>
    </main>
  </div>
)

export default ErrorScreen
