import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Phone } from 'lucide-react'
import type { ComponentProps } from 'react'

const PREFERRED_CONTACT_OPTIONS = [
  { value: 'whatsapp', label: 'WhatsApp', icon: <WhatsAppIcon className="size-4 text-whatsapp" /> },
  { value: 'call', label: 'Call', icon: <Phone className="size-4" aria-hidden="true" /> },
]

/** "How should we contact you?": WhatsApp or Call, for every public form (spec M1-02 AC-4, M1-05 AC-9, M1-06). */
const PreferredContactField = ({ inputProps }: { inputProps: Omit<ComponentProps<'input'>, 'type' | 'value'> }) => (
  <ChoiceField legend="How should we contact you?" options={PREFERRED_CONTACT_OPTIONS} inputProps={inputProps} />
)

export default PreferredContactField
