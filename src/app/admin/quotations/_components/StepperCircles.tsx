import type { stepperProgress } from '@/lib/quotation-steps'
import { Check } from 'lucide-react'

type CirclesProps = { progress: ReturnType<typeof stepperProgress>; onGo: (step: number) => void }

const placeOf = (index: number, current: number) => {
  if (index === current) return 'current'
  return index < current ? 'done' : 'ahead'
}

/** The stages of the phone stepper as circles (spec M9-10, mockup m4-03 phones); each opens its stage's first step. */
const StepperCircles = ({ progress, onGo }: CirclesProps) => (
  <nav aria-label="Quotation steps">
    <ol className="flex items-center">
      {progress.stages.map((stage, index) => {
        const place = placeOf(index, progress.current)
        return (
          <li key={stage.name} data-place={place} className="group/stage flex flex-1 items-center last:flex-none">
            <button
              type="button"
              aria-label={`${index + 1}: ${stage.name}`}
              aria-current={place === 'current' ? 'step' : undefined}
              onClick={() => onGo(stage.first)}
              className="relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-input bg-card text-sm font-semibold text-muted-foreground tabular-nums transition-colors group-data-[place=current]/stage:border-primary group-data-[place=current]/stage:bg-primary group-data-[place=current]/stage:text-primary-foreground group-data-[place=done]/stage:border-primary group-data-[place=done]/stage:text-primary after:absolute after:-inset-1.5 focus-visible:ring-3 focus-visible:ring-ring/35 focus-visible:outline-none motion-reduce:transition-none"
            >
              {place === 'done' && <Check aria-hidden="true" className="size-4" />}
              {place !== 'done' && index + 1}
            </button>
            <span
              aria-hidden="true"
              className="mx-1 h-0.5 min-w-1 flex-1 rounded-full bg-muted group-last/stage:hidden group-data-[place=done]/stage:bg-primary"
            />
          </li>
        )
      })}
    </ol>
  </nav>
)

export default StepperCircles
