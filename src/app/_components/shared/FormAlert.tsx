import { WHATSAPP_LINK } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

type FormAlertProps = { children: ReactNode; withWhatsApp?: boolean; className?: string }

/**
 * A form's notice above its fields (spec M1-05 AC-10, M1-06 AC-6, AC-10): "Please check the marked fields.", the 429
 * message or "not available"; `withWhatsApp` ends the sentence with a WhatsApp link.
 */
const FormAlert = ({ children, withWhatsApp = false, className }: FormAlertProps) => (
  <div
    role="alert"
    className={cn(
      'flex items-start gap-2 rounded-md border border-destructive/40 p-3 text-sm text-destructive',
      className,
    )}
  >
    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
    <p>
      <span>{children}</span>
      {withWhatsApp && (
        <>
          {' '}
          <a href={WHATSAPP_LINK} className="font-semibold underline underline-offset-4">
            WhatsApp
          </a>
          .
        </>
      )}
    </p>
  </div>
)

export default FormAlert
