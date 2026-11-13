import { cn, type SeasonMonth } from '@/lib/utils'

const MONTH_INITIALS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']

const LEGEND = [
  { label: 'Best', className: 'bg-primary' },
  { label: 'Possible', className: 'bg-primary/45' },
  { label: 'Most hotels closed', className: 'bg-border' },
]

/**
 * The twelve-month strip and its legend (spec M1-03 AC-7, mockup m1-03). Both are aria-hidden: the "Best time to go"
 * sentence beside them says the same in words.
 */
const SeasonStrip = ({ months }: { months: readonly SeasonMonth[] }) => (
  <>
    <ol aria-hidden="true" className="mt-3 grid grid-cols-12 gap-1">
      {months.map((season, index) => (
        <li
          // The twelve positions never change order, so the month number is a stable key.
          key={index}
          data-season={season}
          className="group/month grid gap-1 text-center"
        >
          <span className="h-2 rounded-full bg-border group-data-[season=best]/month:bg-primary group-data-[season=possible]/month:bg-primary/45" />
          <span className="text-xs font-semibold text-muted-foreground group-data-[season=best]/month:text-foreground">
            {MONTH_INITIALS[index]}
          </span>
        </li>
      ))}
    </ol>
    <ul aria-hidden="true" className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {LEGEND.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span className={cn('size-2.5 rounded-full', item.className)} />
          {item.label}
        </li>
      ))}
    </ul>
  </>
)

export default SeasonStrip
