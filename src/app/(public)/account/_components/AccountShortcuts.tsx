import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { MY_PAYMENTS_PAGE_LINK, PROFILE_PAGE_LINK } from '@/lib/account'
import { CALL_LINK, CALL_NUMBER, TRIPS_PAGE_LINK, WHATSAPP_LINK, WHATSAPP_NUMBER } from '@/lib/constants'
import { ChevronRight, Compass, FileText, type LucideIcon, Phone, Receipt, User } from 'lucide-react'
import Link from 'next/link'

const LINK =
  'group/link flex min-h-14 items-center gap-3 rounded-xl px-3 py-2 transition duration-150 hover:bg-accent active:scale-98 motion-reduce:transition-none'

const LinkBody = ({ icon: Icon, title, line }: { icon: LucideIcon; title: string; line: string }) => (
  <>
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
      <Icon className="size-5" aria-hidden="true" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block font-semibold">{title}</span>
      <span className="block text-sm text-muted-foreground">{line}</span>
    </span>
    <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
  </>
)

/**
 * The overview's side column (spec M5-01 AC-8): quick links (Browse trips, Get a quote, My payments from M5-04, Your
 * profile) and "Questions about a trip?" with WhatsApp and call.
 */
const AccountShortcuts = () => (
  <aside aria-label="Shortcuts" className="grid content-start gap-6">
    <section
      aria-labelledby="links-title"
      className="rounded-2xl border bg-card p-3 text-card-foreground shadow-sm sm:p-4"
    >
      <h2 id="links-title" className="px-3 pt-2 font-sans text-lg font-semibold">
        Quick links
      </h2>
      <ul className="mt-2 grid gap-1">
        <li>
          <Link href={TRIPS_PAGE_LINK} className={LINK}>
            <LinkBody icon={Compass} title="Browse trips" line="Weekly departures and custom trips" />
          </Link>
        </li>
        <li>
          <QuoteLink opening={{}} className={LINK}>
            <LinkBody icon={FileText} title="Get a quote" line="For a trip, a hotel or transport" />
          </QuoteLink>
        </li>
        <li>
          <Link href={MY_PAYMENTS_PAGE_LINK} className={LINK}>
            <LinkBody icon={Receipt} title="My payments" line="Receipts for what you paid" />
          </Link>
        </li>
        <li>
          <Link href={PROFILE_PAGE_LINK} className={LINK}>
            <LinkBody icon={User} title="Your profile" line="Name, phone and password" />
          </Link>
        </li>
      </ul>
    </section>
    <section
      aria-labelledby="help-title"
      className="rounded-2xl bg-inverse bg-topo p-5 text-inverse-foreground shadow-md sm:p-6"
    >
      <h2 id="help-title" className="text-h3">
        Questions about a trip?
      </h2>
      <p className="mt-2 text-sm text-inverse-muted">We reply on WhatsApp or by phone.</p>
      <div className="mt-5 grid gap-2">
        <Button asChild variant="whatsapp" className="w-full">
          <a href={WHATSAPP_LINK}>
            <WhatsAppIcon />
            WhatsApp {WHATSAPP_NUMBER}
          </a>
        </Button>
        <Button asChild variant="outline-inverse" className="w-full">
          <a href={CALL_LINK}>
            <Phone aria-hidden="true" />
            Call {CALL_NUMBER}
          </a>
        </Button>
      </div>
    </section>
  </aside>
)

export default AccountShortcuts
