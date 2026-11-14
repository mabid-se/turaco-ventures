import FieldFrame, { type FieldFrameProps } from '@/app/_components/shared/form/FieldFrame'
import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'

export type NativeOption = { value: string; label: string }
export type NativeOptionGroup = { label: string; options: readonly NativeOption[] }

type NativeSelectFieldProps = FieldFrameProps & {
  /** Plain options, or groups of options (hotels by destination). */
  options: readonly (NativeOption | NativeOptionGroup)[]
  /** Spread `register('name')` here; `disabled` and other select props pass through. */
  selectProps: Omit<ComponentProps<'select'>, 'id' | 'children'>
}

const isGroup = (option: NativeOption | NativeOptionGroup): option is NativeOptionGroup => 'options' in option

/**
 * A native select with label, hint and inline error (spec M1-05 AC-8, M1-06): phones show their own picker, as the
 * mockups and PhoneField do. Long lists may be grouped with `optgroup`.
 */
const NativeSelectField = ({ options, selectProps, ...frame }: NativeSelectFieldProps) => (
  <FieldFrame {...frame}>
    {(control) => (
      <div className="relative">
        <select
          {...selectProps}
          {...control}
          className="h-11 w-full cursor-pointer appearance-none rounded-md border border-input bg-card pr-9 pl-3.5 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive"
        >
          {options.map((option) => {
            if (!isGroup(option)) {
              return (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              )
            }
            return (
              <optgroup key={option.label} label={option.label}>
                {option.options.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </optgroup>
            )
          })}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      </div>
    )}
  </FieldFrame>
)

export default NativeSelectField
