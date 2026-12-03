'use client'

import { Button } from '@/app/_components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/app/_components/ui/sheet'
import { ArrowLeft, ChevronRight, Pencil } from 'lucide-react'
import { type ReactNode, useState } from 'react'

type FormSectionProps = {
  /** The anchor the At a glance links use, for example `panel-details`. */
  id: string
  title: string
  /** The line under the title ("How we reach this vendor. Only the team sees them."). */
  line: string
  /** The one-line summary on the section's line below 1280 px. */
  summary: string
  /** Opens the section's edit dialog; left out for a role that only reads. */
  onEdit?: () => void
  /** The section's read view. */
  children: ReactNode
}

/** "Edit" with the section's name for screen readers ("Edit details"). */
const EditButton = ({ title, onEdit }: { title: string; onEdit: () => void }) => (
  <Button
    type="button"
    variant="outline"
    size="sm"
    aria-haspopup="dialog"
    aria-label={`Edit ${title.toLowerCase()}`}
    onClick={onEdit}
  >
    <Pencil aria-hidden="true" />
    Edit
  </Button>
)

/**
 * A section of an admin form page (spec M3-02 AC-9, M3-08 Q10 B and Q13; DESIGN.md "Admin form page"). From 1280 px a
 * card with its title, line, "Edit" and read view; below 1280 px one line with the summary that opens the section full
 * screen, with Back and Edit (interim layout 2, until M8-09).
 */
const FormSection = ({ id, title, line, summary, onEdit, children }: FormSectionProps) => {
  const [isOpen, setOpen] = useState(false)
  const edit = onEdit
    ? () => {
        setOpen(false)
        onEdit()
      }
    : undefined

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-24 rounded-2xl border bg-card text-card-foreground shadow-sm"
    >
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-5 text-left transition-colors hover:bg-accent/50 active:scale-98 motion-reduce:transition-none xl:hidden"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{title}</span>{' '}
          <span className="block truncate text-sm text-muted-foreground">{summary}</span>
        </span>
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </button>
      <div className="hidden xl:block">
        <div className="flex items-start justify-between gap-3 border-b px-6 py-4">
          <div className="min-w-0">
            <h2 id={`${id}-title`} className="font-sans text-lg font-semibold">
              {title}
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{line}</p>
          </div>
          {edit && <EditButton title={title} onEdit={edit} />}
        </div>
        <div className="p-6">{children}</div>
      </div>
      <Sheet open={isOpen} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="gap-0 overflow-y-auto bg-card p-0 text-base text-card-foreground data-[side=right]:w-full data-[side=right]:sm:max-w-none xl:hidden"
        >
          <div className="sticky top-0 z-10 flex items-center gap-2 border-b bg-card px-2 py-2">
            <SheetClose asChild>
              <Button type="button" variant="ghost" size="icon" aria-label="Back">
                <ArrowLeft aria-hidden="true" />
              </Button>
            </SheetClose>
            <SheetTitle className="min-w-0 flex-1 truncate font-sans text-base font-semibold">{title}</SheetTitle>
            {edit && <EditButton title={title} onEdit={edit} />}
          </div>
          <SheetDescription className="px-5 pt-4 text-sm text-muted-foreground">{line}</SheetDescription>
          <div className="p-5">{children}</div>
        </SheetContent>
      </Sheet>
    </section>
  )
}

export default FormSection
