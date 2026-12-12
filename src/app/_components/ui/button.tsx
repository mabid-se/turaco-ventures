import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Slot } from 'radix-ui'

// shadcn Button, restyled to the approved design system (DESIGN.md "Components": ui-button).
// Pill radius, 44 px default height, and the brand variants inverse, outline-inverse and whatsapp.
// Focus uses the global :focus-visible outline from globals.css.
const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-transparent text-sm leading-none font-semibold whitespace-nowrap transition-colors duration-150 select-none disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:size-4.5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        outline: 'border-input bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground',
        ghost: 'bg-transparent text-inherit hover:bg-accent hover:text-accent-foreground',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        inverse: 'bg-inverse text-inverse-foreground hover:bg-inverse/85',
        'outline-inverse':
          'border-inverse-foreground/55 bg-inverse/30 text-inverse-foreground hover:bg-inverse-foreground/15',
        whatsapp: 'bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90',
        link: 'h-auto bg-transparent px-0 text-inherit underline underline-offset-4',
      },
      size: {
        default: 'h-11 px-5',
        sm: 'h-9 px-3.5 pointer-coarse:h-11',
        lg: 'h-13 px-7 text-base',
        icon: 'size-11 px-0',
        'icon-sm': 'size-9 px-0 pointer-coarse:size-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
