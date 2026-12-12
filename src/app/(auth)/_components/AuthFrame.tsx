import ThemeToggle from '@/app/_components/layout/SiteHeader/ThemeToggle'
import SkipLink from '@/app/_components/layout/SkipLink'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { HOME_PAGE_LINK, LOGO_LIGHT, LOGO_ON_DARK, SITE_NAME, SITE_TAGLINE, WHATSAPP_LINK } from '@/lib/constants'
import { MapPin } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

/**
 * The calm frame of every auth page (spec M2-01 AC-1, M2-08 Q1 "split-glass"): from 1024 px the landscape photo with
 * the tagline fills the left half and the form sits on the sand background; below 1024 px the photo fills the page
 * behind a navy scrim and the form sits in a glass card. No footer and no floating WhatsApp button, one help line.
 */
const AuthFrame = ({ children }: { children: ReactNode }) => (
  <div className="relative flex min-h-dvh flex-col lg:grid lg:grid-cols-2">
    <SkipLink />
    <aside aria-label="Welcome" className="absolute inset-0 overflow-hidden lg:relative">
      <Image
        src="/images/web/hero-hunza.jpg"
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-inverse/75 lg:bg-transparent lg:bg-linear-to-t lg:from-inverse/90 lg:via-inverse/35 lg:to-inverse/10" />
      <div className="relative hidden h-full flex-col justify-end p-10 text-inverse-foreground lg:flex xl:p-14">
        <p className="text-xs font-semibold tracking-eyebrow text-primary uppercase">{SITE_TAGLINE}</p>
        <p className="mt-3 max-w-md font-heading text-h2 font-bold">
          Your next trip starts <span className="text-primary italic">here</span>
        </p>
        <p className="mt-4 max-w-sm text-inverse-foreground/85">
          One account for your quote requests and trips with {SITE_NAME}.
        </p>
        <p className="mt-10 flex items-center gap-2 text-sm text-inverse-foreground/80">
          <MapPin className="size-4" aria-hidden="true" />
          Hunza Valley, Gilgit-Baltistan
        </p>
      </div>
    </aside>

    <div className="relative flex flex-1 flex-col px-gutter py-4 text-inverse-foreground lg:text-foreground">
      <header className="flex items-center justify-between gap-3">
        {/* Named by its words plus ", home" (WCAG 2.5.3 label in name; the tagline is hidden, spec M7-01). */}
        <Link href={HOME_PAGE_LINK} className="flex min-h-11 items-center gap-3 rounded-lg">
          {/* The artwork is 1460 x 1257 px; 51 x 44 keeps that ratio at h-11. */}
          <Image
            src={LOGO_LIGHT}
            alt=""
            width={51}
            height={44}
            className="hidden h-11 w-auto lg:block dark:lg:hidden"
          />
          <Image src={LOGO_ON_DARK} alt="" width={51} height={44} className="h-11 w-auto lg:hidden dark:lg:block" />
          <span className="flex flex-col leading-none">
            <span className="font-heading text-lg font-semibold">
              {SITE_NAME}
              <span className="sr-only">, home</span>
            </span>
            <span
              aria-hidden="true"
              className="mt-1 hidden text-xs font-semibold tracking-tagline uppercase opacity-80 xs:block"
            >
              {SITE_TAGLINE}
            </span>
          </span>
        </Link>
        <ThemeToggle />
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="flex flex-1 flex-col items-center justify-center py-10 focus:outline-none sm:py-14"
      >
        <div className="w-full max-w-md rounded-2xl border bg-card/85 p-6 text-card-foreground shadow-lg backdrop-blur-xl sm:p-8 lg:border-0 lg:bg-transparent lg:p-0 lg:text-foreground lg:shadow-none lg:backdrop-blur-none">
          {children}
        </div>
      </main>

      <footer className="text-center text-sm text-inverse-foreground/85 lg:text-muted-foreground">
        Need help?{' '}
        <a
          href={WHATSAPP_LINK}
          className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-inverse-foreground underline underline-offset-4 lg:text-foreground"
        >
          <WhatsAppIcon className="size-4" />
          WhatsApp us
        </a>
      </footer>
    </div>
  </div>
)

export default AuthFrame
