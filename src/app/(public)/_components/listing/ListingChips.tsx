import type { ListingChip } from '@/lib/listings'

type ListingChipsProps = {
  /** The region name ("Filter hotels") and the chip group's legend ("Destination"). */
  label: string
  legend: string
  chips: ListingChip[]
  value: string | null
  onChange: (value: string | null) => void
  /** The id of the "All" chip, which "Clear filter" focuses. */
  allId: string
}

/** The raised filter card over the photo band, with one chip group (spec M1-05 AC-2, AC-4; filter design A). */
const ListingChips = ({ label, legend, chips, value, onChange, allId }: ListingChipsProps) => (
  <section aria-label={label} className="relative z-10 mx-auto -mt-14 w-full max-w-page px-gutter">
    <div className="rounded-xl border bg-card p-4 text-card-foreground shadow-lg sm:p-5">
      <fieldset>
        <legend className="text-sm leading-tight font-semibold">{legend}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <button
              key={chip.name}
              id={chip.value === null ? allId : undefined}
              type="button"
              aria-pressed={chip.value === value}
              onClick={() => onChange(chip.value)}
              className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-input px-4 text-sm font-semibold transition-colors hover:bg-accent aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {chip.name}{' '}
              <span className="text-muted-foreground tabular-nums group-aria-pressed:text-background/75">
                {chip.count}
              </span>
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  </section>
)

export default ListingChips
