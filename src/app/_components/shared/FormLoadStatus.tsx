import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { WHATSAPP_LINK } from '@/lib/constants'
import { LoaderCircle, RotateCw } from 'lucide-react'

type FormLoadStatusProps = { failed: boolean; onRetry: () => void }

/**
 * What a dialog shows while its form's code loads, or when it cannot (spec M7-02 AC-7): the dialog opens at
 * once, so on a slow phone network a "Request a quote" or "Request a booking" button never looks dead.
 */
const FormLoadStatus = ({ failed, onRetry }: FormLoadStatusProps) => {
  if (!failed)
    return (
      <div role="status" className="flex min-h-64 items-center justify-center gap-2 p-6 text-sm text-muted-foreground">
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
        Opening the form
      </div>
    )

  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-4 p-6 text-center">
      <div role="alert">
        <p className="font-semibold">We could not open the form</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Check your connection and try again, or message us on WhatsApp.
        </p>
      </div>
      <div className="grid w-full gap-3 sm:flex sm:w-auto sm:justify-center">
        <Button type="button" onClick={() => onRetry()}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
        <Button asChild variant="whatsapp">
          <a href={WHATSAPP_LINK}>
            <WhatsAppIcon />
            WhatsApp us
          </a>
        </Button>
      </div>
    </div>
  )
}

export default FormLoadStatus
