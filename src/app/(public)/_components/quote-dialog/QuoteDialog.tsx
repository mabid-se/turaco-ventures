'use client'

import QuoteDetailsFields from '@/app/(public)/_components/quote-dialog/QuoteDetailsFields'
import QuoteItemFields, { firstFieldId } from '@/app/(public)/_components/quote-dialog/QuoteItemFields'
import QuoteSent from '@/app/(public)/_components/quote-dialog/QuoteSent'
import FormAlert from '@/app/_components/shared/FormAlert'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import type { QuoteDialogState, QuoteItem } from '@/hooks/use-quote-dialog'
import { vehicleTypeName } from '@/lib/constants'
import { formatPKR } from '@/lib/format/formatPKR'
import { ArrowRight, CircleAlert, LoaderCircle, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useWatch } from 'react-hook-form'

/** What the header says about the item (mockups m1-06, m1-07). */
function summaryOf(item: QuoteItem) {
  const price = (amount: number | null, unit: string) =>
    amount === null ? 'Price on request' : `From ${formatPKR(amount)} ${unit}`
  if (item.kind === 'hotel') {
    const { hotel } = item
    return {
      intro: 'Tell us your dates and rooms. We reply with availability and the price.',
      name: hotel.name,
      line: hotel.address,
      photo: hotel.images[0]?.url ?? hotel.coverImageUrl ?? null,
      price: price(hotel.startingPrice, 'per night'),
    }
  }
  const { vehicle } = item
  return {
    intro: 'Tell us your dates and group. We reply with availability and the price.',
    name: vehicle.name,
    line: `${vehicleTypeName(vehicle.type)}, up to ${vehicle.capacity} passengers`,
    photo: vehicle.images[0]?.url ?? vehicle.coverImageUrl ?? null,
    price: price(vehicle.startingPrice, 'per day'),
  }
}

const SendButton = ({ quote }: { quote: QuoteDialogState }) => {
  if (quote.isSending) {
    return (
      <Button type="button" size="lg" aria-disabled="true" className="aria-disabled:cursor-progress">
        <LoaderCircle className="animate-spin" aria-hidden="true" />
        Sending…
      </Button>
    )
  }
  return (
    <Button type="submit" form="quote-form" size="lg" disabled={quote.turnstile.mode === 'unavailable'}>
      Send request <ArrowRight aria-hidden="true" />
    </Button>
  )
}

/** The form with its notices (spec M1-05 AC-9, AC-10): the failure and 429 alerts stay inside the dialog. */
const QuoteForm = ({ quote, item }: { quote: QuoteDialogState; item: QuoteItem }) => {
  const hasErrors = Object.keys(quote.form.formState.errors).length > 0
  const country = useWatch({ control: quote.form.control, name: 'country' })
  return (
    <form
      id="quote-form"
      aria-label="Get a quote"
      noValidate
      onSubmit={quote.submit}
      className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5"
    >
      {quote.turnstile.mode === 'unavailable' && (
        <FormAlert withWhatsApp className="mb-5">
          The form is not available right now. Send your request on
        </FormAlert>
      )}
      {quote.notice === 'failed' && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-md border border-destructive/40 p-3 text-destructive"
        >
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">We could not send your request</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Your details are still here. Try again, or send them to us on WhatsApp.
            </p>
          </div>
        </div>
      )}
      {quote.notice === 'rate-limited' && (
        <FormAlert withWhatsApp className="mb-5">
          You have sent several requests in the last hour. Please try again later, or send your request on
        </FormAlert>
      )}
      {hasErrors && <FormAlert className="mb-5">Please check the marked fields.</FormAlert>}
      <QuoteItemFields
        form={quote.form}
        today={quote.today}
        kind={item.kind}
        roomTypes={item.kind === 'hotel' ? item.hotel.roomTypes : undefined}
      />
      {/* The divider is on a wrapper: a fieldset draws its legend into its own top border. */}
      <div className="mt-6 border-t pt-6">
        <fieldset className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5">
          <legend className="col-span-2 mb-3 text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
            Your details
          </legend>
          <QuoteDetailsFields
            register={(name) => quote.form.register(name)}
            errors={quote.form.formState.errors}
            country={country}
            onCountryChange={(value) => quote.form.setValue('country', value, { shouldDirty: true })}
            turnstile={quote.turnstile}
            phoneHint="We reply on this number."
            notesPlaceholder="Anything we should know"
          />
        </fieldset>
      </div>
    </form>
  )
}

const focusFirstField = (item: QuoteItem) => document.getElementById(firstFieldId(item))?.focus()

const QuoteBody = ({ quote, item }: { quote: QuoteDialogState; item: QuoteItem }) => {
  const summary = summaryOf(item)
  const isReturning = useRef(false)

  useEffect(() => {
    if (quote.outcome === 'form' && isReturning.current) focusFirstField(item)
    isReturning.current = false
  }, [quote.outcome, item])

  const changeDetails = () => {
    isReturning.current = true
    quote.changeDetails()
  }

  return (
    <>
      <div className="grid gap-4 border-b p-4 sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-h3">Get a quote</DialogTitle>
            <DialogDescription className="mt-1">{summary.intro}</DialogDescription>
          </div>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="Close">
              <X aria-hidden="true" />
            </Button>
          </DialogClose>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-secondary p-3 text-secondary-foreground">
          <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
            <RemotePhoto src={summary.photo} alt="" sizes="64px" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading text-lg font-semibold">{summary.name}</p>
            <p className="truncate text-sm text-muted-foreground">{summary.line}</p>
            <p className="text-sm font-semibold">{summary.price}</p>
          </div>
        </div>
      </div>
      {quote.outcome === 'form' && <QuoteForm quote={quote} item={item} />}
      {quote.outcome !== 'form' && <QuoteSent state={quote.outcome} item={item} />}
      <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        {quote.outcome === 'form' && (
          <>
            <p className="text-sm text-muted-foreground">No payment now. We reply on WhatsApp or by phone.</p>
            <SendButton quote={quote} />
          </>
        )}
        {quote.outcome === 'duplicate' && (
          <Button type="button" variant="ghost" size="lg" onClick={changeDetails}>
            Change details
          </Button>
        )}
        {quote.outcome !== 'form' && (
          <DialogClose asChild>
            <Button type="button" variant="outline" size="lg" className="sm:ml-auto">
              Close
            </Button>
          </DialogClose>
        )}
      </div>
    </>
  )
}

/**
 * The quote dialog (spec M1-05 AC-6 to AC-10, mockups m1-06 and m1-07): one per page, opened with a hotel or vehicle.
 * Centred from sm, a bottom sheet with its own scroll on phones. Focus moves to the first field and goes back to the
 * "Get a quote" button that opened it.
 */
const QuoteDialog = ({ quote }: { quote: QuoteDialogState }) => {
  const opener = useRef<HTMLElement | null>(null)
  const { item } = quote

  return (
    <Dialog open={quote.isOpen} onOpenChange={(open) => !open && quote.close()}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={(event) => {
          opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
          event.preventDefault()
          if (item) focusFirstField(item)
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          opener.current?.focus()
        }}
        className="inset-x-0 top-auto bottom-0 flex max-h-viewport-xl max-w-none translate-y-0 flex-col gap-0 overflow-hidden rounded-t-2xl rounded-b-none border bg-card p-0 text-base text-card-foreground shadow-lg ring-0 sm:inset-x-4 sm:top-1/2 sm:bottom-auto sm:max-h-viewport-lg sm:max-w-2xl sm:-translate-y-1/2 sm:rounded-2xl"
      >
        {item && <QuoteBody quote={quote} item={item} />}
      </DialogContent>
    </Dialog>
  )
}

export default QuoteDialog
