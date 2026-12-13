'use client'

import FormLoadStatus from '@/app/_components/shared/FormLoadStatus'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { useLazyComponent } from '@/hooks/use-lazy-component'
import type { Me } from '@/hooks/use-me'
import { MY_BOOKINGS_PAGE_LINK } from '@/lib/account'
import type { BookingItem } from '@/lib/booking-request'
import { WHATSAPP_LINK } from '@/lib/constants'
import { CircleCheck, Clock } from 'lucide-react'
import Link from 'next/link'
import { type ReactNode, useState } from 'react'

export type { BookingItem }

type Outcome = 'form' | 'sent' | 'duplicate'

/** The form's code (date picker, form and validation libraries) loads when the dialog first opens (spec M7-02 AC-6). */
const loadBookingForm = () => import('@/app/(public)/_components/booking-request/BookingRequestForm')

const Done = ({ icon, title, line, actions }: { icon: ReactNode; title: string; line: string; actions: ReactNode }) => (
  <div role="status" className="grid justify-items-center gap-3 px-4 py-8 text-center sm:px-6">
    <span className="grid size-14 place-items-center rounded-full bg-success/15 text-success">{icon}</span>
    <h3 className="text-h3">{title}</h3>
    <p className="max-w-sm text-sm text-muted-foreground">{line}</p>
    <div className="mt-2 flex flex-col gap-3 sm:flex-row">{actions}</div>
  </div>
)

const SeeMyBookings = ({ variant }: { variant?: 'outline' }) => (
  <Button asChild variant={variant}>
    <Link href={MY_BOOKINGS_PAGE_LINK}>See my bookings</Link>
  </Button>
)

type BookingRequestDialogProps = {
  item: BookingItem
  user: Pick<Me, 'name' | 'phone' | 'email'>
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * "Request a booking" (spec M5-05 AC-2 to AC-5, mockup on `m1-05` to `m1-07`, Q2 A one step): the item, then the form,
 * then "We got your request" or "already pending". Centred from sm, a bottom sheet on phones.
 */
const BookingRequestDialog = ({ item, user, open, onOpenChange }: BookingRequestDialogProps) => {
  const [outcome, setOutcome] = useState<Outcome>('form')
  const { Component: BookingRequestForm, failed, retry } = useLazyComponent(loadBookingForm, open)
  const changeOpen = (next: boolean) => {
    if (!next) setOutcome('form')
    onOpenChange(next)
  }
  const views: Record<Outcome, ReactNode> = {
    form: BookingRequestForm ? (
      <BookingRequestForm
        item={item}
        user={user}
        onSent={() => setOutcome('sent')}
        onDuplicate={() => setOutcome('duplicate')}
      />
    ) : (
      <FormLoadStatus failed={failed} onRetry={retry} />
    ),
    sent: (
      <Done
        icon={<CircleCheck className="size-7" aria-hidden="true" />}
        title="We got your request"
        line="We check availability and confirm on WhatsApp or by phone, usually within a day. Follow it in My bookings."
        actions={
          <>
            <SeeMyBookings />
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Close
              </Button>
            </DialogClose>
          </>
        }
      />
    ),
    duplicate: (
      <Done
        icon={<Clock className="size-7" aria-hidden="true" />}
        title="You already have a pending request for this"
        line="We are working on it. To change the dates or people, message us or cancel it in My bookings and send a new one."
        actions={
          <>
            <SeeMyBookings variant="outline" />
            <Button asChild variant="whatsapp">
              <a href={WHATSAPP_LINK}>
                <WhatsAppIcon />
                WhatsApp us
              </a>
            </Button>
          </>
        }
      />
    ),
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent className="inset-x-0 top-auto bottom-0 flex max-h-viewport-xl max-w-none translate-y-0 flex-col gap-0 overflow-y-auto rounded-t-2xl rounded-b-none border bg-card p-0 text-base text-card-foreground shadow-lg ring-0 sm:inset-x-4 sm:top-1/2 sm:bottom-auto sm:max-h-viewport-lg sm:max-w-lg sm:-translate-y-1/2 sm:rounded-2xl">
        <div className="border-b px-4 py-4 pr-12 sm:px-6">
          <DialogTitle className="font-sans text-lg font-semibold">Request a booking</DialogTitle>
          <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
            Choose your dates. We check availability and confirm on WhatsApp or by phone.
          </DialogDescription>
          <div className="mt-4 rounded-xl bg-muted p-3">
            <p className="font-semibold">{item.name}</p>
            <p className="text-sm text-muted-foreground">{item.line}</p>
          </div>
        </div>
        {views[outcome]}
      </DialogContent>
    </Dialog>
  )
}

export default BookingRequestDialog
