import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { WHATSAPP_LINK, WHATSAPP_NUMBER } from '@/lib/constants'
import Link from 'next/link'

/** Floating WhatsApp link on every public page (spec M0-04 AC-8), in its own landmark (spec M7-01 AC-4). */
const WhatsAppButton = () => (
  <aside aria-label="WhatsApp chat">
    <Link
      href={WHATSAPP_LINK}
      aria-label={`Chat with us on WhatsApp, ${WHATSAPP_NUMBER}`}
      className="fixed right-4 bottom-4 z-30 grid size-14 place-items-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="size-7" />
    </Link>
  </aside>
)

export default WhatsAppButton
