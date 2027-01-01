'use client'

import FreshLink from '@/app/_components/shared/FreshLink'
import { Button } from '@/app/_components/ui/button'
import { useMe } from '@/hooks/use-me'
import { isStaff, LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import type { BookingItem } from '@/lib/booking-request'
import { usePathname } from 'next/navigation'
import { type ComponentProps, useState } from 'react'

import BookingRequestDialog from './BookingRequestDialog'

type RequestBookingButtonProps = Pick<ComponentProps<typeof Button>, 'size' | 'className' | 'variant'> & {
  item: BookingItem
}

/**
 * "Request booking" beside "Request a quote" (spec M5-05 AC-1): a customer opens the booking dialog; a signed-out
 * visitor signs in first and comes back to this page; staff see nothing (the API refuses them anyway).
 */
const RequestBookingButton = ({ item, variant = 'secondary', ...buttonProps }: RequestBookingButtonProps) => {
  const pathname = usePathname()
  const { user, isLoading } = useMe()
  const [open, setOpen] = useState(false)
  if (isLoading || (user && isStaff(user.role))) return null

  if (!user) {
    return (
      <Button asChild variant={variant} {...buttonProps}>
        <FreshLink
          href={withNext(LOGIN_PAGE_LINK, pathname)}
          aria-label={`Request booking for ${item.name} (sign in first)`}
        >
          Request booking
        </FreshLink>
      </Button>
    )
  }
  return (
    <>
      <Button
        type="button"
        variant={variant}
        aria-label={`Request booking for ${item.name}`}
        onClick={() => setOpen(true)}
        {...buttonProps}
      >
        Request booking
      </Button>
      <BookingRequestDialog item={item} user={user} open={open} onOpenChange={setOpen} />
    </>
  )
}

export default RequestBookingButton
