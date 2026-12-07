import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Phone } from 'lucide-react'
import type { ComponentProps } from 'react'

const PREFERRED_CONTACT_OPTIONS = [
  { value: 'whatsapp', label: 'WhatsApp', icon: <WhatsAppIcon className="size-4 text-whatsapp" /> },
  { value: 'call', label: 'Call', icon: <Phone className="size-4" aria-hidden="true" /> },
]

type PreferredContactFieldProps = {
  inputProps: Omit<ComponentProps<'input'>, 'type' | 'value'>
  /** A star after the legend and the error under the choices (the quick quote, spec M4-07 AC-4). */
  required?: boolean
  error?: string
}

/** "How should we contact you?": WhatsApp or Call, for every public form (spec M1-02 AC-4, M1-05 AC-9, M4-07). */
const PreferredContactField = ({ inputProps, required, error }: PreferredContactFieldProps) => (
  <ChoiceField
    legend="How should we contact you?"
    options={PREFERRED_CONTACT_OPTIONS}
    inputProps={inputProps}
    required={required}
    error={error}
  />
)

export default PreferredContactField
