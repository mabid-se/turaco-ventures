import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import { Button } from '@/app/_components/ui/button'
import { cn } from '@/lib/utils'

type ToolButtonProps = Omit<ComponentProps<typeof Button>, 'children'> & {
  name: string
  icon: LucideIcon
  /** A toggle (bold, a list, an alignment) says whether it is on; a one-off action (undo, divider) leaves it out. */
  pressed?: boolean
}

/** One toolbar button: an icon with its name as label and tooltip, pressed when its format is on (spec M7-15 AC-10). */
const ToolButton = ({ name, icon: Icon, pressed, className, ...props }: ToolButtonProps) => (
  <Button
    type="button"
    variant="ghost"
    size="icon"
    title={name}
    aria-label={name}
    aria-pressed={pressed}
    className={cn('aria-pressed:bg-accent aria-pressed:text-accent-foreground', className)}
    {...props}
  >
    <Icon aria-hidden="true" />
  </Button>
)

/** The thin line between groups of tools. */
export const ToolDivider = () => <span className="mx-0.5 h-6 w-px bg-border" aria-hidden="true" />

export default ToolButton
