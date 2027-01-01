import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import FreshLink from '@/app/_components/shared/FreshLink'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/app/_components/ui/sheet'
import { MAIN_NAV_ITEMS, WHATSAPP_LINK, WHATSAPP_NUMBER } from '@/lib/constants'
import { isActiveLink } from '@/lib/utils'
import { LogIn, Menu, X } from 'lucide-react'
import Link from 'next/link'

type MobileMenuProps = {
  currentPath: string
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  /** "Sign in" while signed out (spec M2-01 AC-9); null once signed in or while the header is still checking. */
  signInLink: string | null
}

/**
 * Phone and tablet menu (spec M0-04 AC-4): a disclosure below the header, as in the mockup. The Sheet is not modal,
 * so the Menu button (its icon turns into an X) toggles it, there is no backdrop and no second close button. Radix
 * gives the button aria-expanded, closes on Escape and returns focus to it; every link closes the sheet. The header
 * owns the open state, so it can turn solid while the menu is open.
 */
const MobileMenu = ({ currentPath, isOpen, onOpenChange, signInLink }: MobileMenuProps) => (
  <Sheet open={isOpen} onOpenChange={onOpenChange} modal={false}>
    <SheetTrigger asChild>
      <Button type="button" variant="ghost" size="icon" aria-label="Menu" className="group lg:hidden">
        <Menu aria-hidden="true" className="group-aria-expanded:hidden" />
        <X aria-hidden="true" className="hidden group-aria-expanded:block" />
      </Button>
    </SheetTrigger>
    <SheetContent
      side="top"
      showCloseButton={false}
      aria-describedby={undefined}
      className="border-t bg-background text-foreground data-[side=top]:top-header lg:hidden"
    >
      <SheetTitle className="sr-only">Menu</SheetTitle>
      <nav aria-label="Mobile" className="mx-auto w-full max-w-page px-gutter py-4">
        <ul className="grid gap-1 text-lg font-semibold">
          {MAIN_NAV_ITEMS.map((item) => (
            <li key={item.link}>
              <SheetClose asChild>
                <Link
                  href={item.link}
                  aria-current={isActiveLink(currentPath, item.link) ? 'page' : undefined}
                  className="flex min-h-12 items-center rounded-lg px-3 hover:bg-accent aria-[current=page]:bg-accent"
                >
                  {item.name}
                </Link>
              </SheetClose>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid gap-2 border-t pt-4">
          <SheetClose asChild>
            <Button asChild size="lg" className="w-full">
              <QuoteLink opening={{}}>Request a quote</QuoteLink>
            </Button>
          </SheetClose>
          {signInLink && (
            <SheetClose asChild>
              <Button asChild variant="outline" size="lg" className="w-full">
                <FreshLink href={signInLink}>
                  <LogIn aria-hidden="true" />
                  Sign in
                </FreshLink>
              </Button>
            </SheetClose>
          )}
          <Button asChild variant="outline" size="lg" className="w-full">
            <a href={WHATSAPP_LINK}>
              <WhatsAppIcon />
              <span className="select-text">WhatsApp {WHATSAPP_NUMBER}</span>
            </a>
          </Button>
        </div>
      </nav>
    </SheetContent>
  </Sheet>
)

export default MobileMenu
