import type { ComponentProps } from 'react'

/** A heading between groups of fields (mockups `m3-03`, `m3-04`: About, Season and tips, On the website). */
export const SectionTitle = ({ children }: { children: string }) => (
  <div className="border-t pt-5 first:border-t-0 first:pt-0 sm:col-span-2">
    <h3 className="font-sans text-base font-semibold">{children}</h3>
  </div>
)

type SwitchCardProps = Omit<ComponentProps<'input'>, 'type' | 'role'> & { label: string; hint: string }

/** A labelled on/off switch in a card (mockups `m3-03`, `m3-04` "On the website"); native, so `register` works. */
const SwitchCard = ({ label, hint, id, ...inputProps }: SwitchCardProps & { id: string }) => (
  <label
    htmlFor={id}
    className="flex min-h-11 cursor-pointer items-start justify-between gap-4 rounded-xl border p-4 transition-colors hover:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/35"
  >
    <span className="min-w-0">
      <span id={`${id}-label`} className="block font-semibold">
        {label}
      </span>
      <span id={`${id}-hint`} className="mt-0.5 block text-sm text-muted-foreground">
        {hint}
      </span>
    </span>
    <input
      {...inputProps}
      id={id}
      type="checkbox"
      role="switch"
      aria-labelledby={`${id}-label`}
      aria-describedby={`${id}-hint`}
      className="peer sr-only"
    />
    <span
      aria-hidden="true"
      className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-input transition-colors duration-150 peer-checked:bg-inverse after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-card after:shadow-sm after:transition-transform after:duration-150 peer-checked:after:translate-x-5 motion-reduce:transition-none motion-reduce:after:transition-none"
    />
  </label>
)

export default SwitchCard
