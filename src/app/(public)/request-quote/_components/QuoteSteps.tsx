'use client'

import QuoteDetailsFields from '@/app/(public)/_components/quote-dialog/QuoteDetailsFields'
import ItemNeedFields from '@/app/(public)/request-quote/_components/ItemNeedFields'
import TripNeedFields from '@/app/(public)/request-quote/_components/TripNeedFields'
import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import type { QuoteFormState } from '@/hooks/use-quote-form'
import { QUOTE_NEED_ITEMS } from '@/lib/constants'
import { stepOneFields } from '@/lib/quote-page-rules'
import { ArrowRight, BedDouble, Bus, ChevronLeft, LoaderCircle, Route } from 'lucide-react'
import type { Ref } from 'react'
import { useWatch } from 'react-hook-form'

type StepProps = { quote: QuoteFormState; headingRef: Ref<HTMLHeadingElement> }

const NEED_ICONS = {
  trip: <Route className="size-5" aria-hidden="true" />,
  hotel: <BedDouble className="size-5" aria-hidden="true" />,
  transport: <Bus className="size-5" aria-hidden="true" />,
}
const NEED_OPTIONS = QUOTE_NEED_ITEMS.map((item) => ({ ...item, label: item.name, icon: NEED_ICONS[item.value] }))

const HEADING = 'text-h3 outline-none'
const FOOTER = 'mt-8 flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-start sm:justify-between'

/** Step 1, "What do you need?" (spec M1-06 AC-3 to AC-6). Enter in a field submits the form, which continues. */
export const StepOne = ({ quote, headingRef }: StepProps) => {
  const { form, options } = quote
  const need = useWatch({ control: form.control, name: 'need' })
  const hasErrors = stepOneFields(need).some((field) => form.formState.errors[field])
  const isPartial = need === 'trip' && (!options.destinations || !options.trips)
  return (
    <div className="p-4 sm:p-6">
      <h3 ref={headingRef} tabIndex={-1} className={HEADING}>
        What do you need?
      </h3>
      {hasErrors && <FormAlert className="mt-5">Please check the marked fields.</FormAlert>}
      <div className="mt-5">
        <ChoiceField
          legend="What do you need?"
          variant="card"
          options={NEED_OPTIONS}
          inputProps={form.register('need')}
        />
      </div>
      {isPartial && (
        <p className="mt-5 text-sm text-muted-foreground">
          We could not load every option. Tell us in the notes, or ask on WhatsApp.
        </p>
      )}
      {need === 'trip' && <TripNeedFields quote={quote} />}
      {need !== 'trip' && <ItemNeedFields quote={quote} need={need} />}
      <div className={FOOTER}>
        <p className="text-sm text-muted-foreground">Step 1 of 2</p>
        <Button
          type="submit"
          size="lg"
          aria-disabled={quote.isBlocked || undefined}
          className="aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
        >
          Continue <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}

const SendButton = ({ quote }: { quote: QuoteFormState }) => {
  if (quote.isSending) {
    return (
      <Button type="button" size="lg" aria-disabled="true" className="aria-disabled:cursor-progress">
        <LoaderCircle className="animate-spin" aria-hidden="true" />
        Sending…
      </Button>
    )
  }
  return (
    <Button type="submit" size="lg" disabled={quote.turnstile.mode === 'unavailable'}>
      Send request <ArrowRight aria-hidden="true" />
    </Button>
  )
}

/** Step 2, "Your details" (spec M1-06 AC-7): the details, spam protection and the send. */
export const StepTwo = ({ quote, headingRef }: StepProps) => {
  const { form } = quote
  const [need, country] = useWatch({ control: form.control, name: ['need', 'country'] })
  const { errors } = form.formState
  const stepOne: string[] = stepOneFields(need)
  const hasErrors = Object.keys(errors).some((field) => !stepOne.includes(field))
  return (
    <div className="p-4 sm:p-6">
      <h3 ref={headingRef} tabIndex={-1} className={HEADING}>
        Your details
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">So we can send your quote. We never share your number.</p>
      {quote.turnstile.mode === 'unavailable' && (
        <FormAlert withWhatsApp className="mt-5">
          The form is not available right now. Send your request on
        </FormAlert>
      )}
      {hasErrors && <FormAlert className="mt-5">Please check the marked fields.</FormAlert>}
      {quote.notice === 'rate-limited' && (
        <FormAlert withWhatsApp className="mt-5">
          You have sent several requests in the last hour. Please try again later, or send your request on
        </FormAlert>
      )}
      <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5">
        <QuoteDetailsFields
          register={(name) => form.register(name)}
          errors={errors}
          country={country}
          onCountryChange={(value) => form.setValue('country', value, { shouldDirty: true })}
          turnstile={quote.turnstile}
          city={() => form.register('city')}
          phoneHint="Pakistani or international number. We reply on it."
          notesPlaceholder="Budget, special requests, anything we should know"
        />
      </div>
      <div className={FOOTER}>
        <Button type="button" variant="outline" size="lg" onClick={quote.back}>
          <ChevronLeft aria-hidden="true" />
          Back
        </Button>
        <div className="flex flex-col gap-2 sm:items-end">
          <SendButton quote={quote} />
          <p className="text-sm text-muted-foreground">No payment now.</p>
        </div>
      </div>
    </div>
  )
}
