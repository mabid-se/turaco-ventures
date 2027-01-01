'use client'

import { Dialog, DialogContent, DialogTitle } from '@/app/_components/ui/dialog'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { canSee, type Role } from '@/lib/auth'
import type { MediaFile } from '@/lib/gallery'
import { PICKER_DIALOG } from '@/lib/utils'
import dynamic from 'next/dynamic'
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'

/** What the picker needs to know about the place that takes the photo (spec M9-04 AC-9). */
export type PickerRequest = {
  /** Under the title: "Naran", "Attraction: Saif-ul-Malook Lake". */
  place: string
  /** The Back arrow's name: "Back to Edit photos". */
  backLabel: string
  /** The addresses already in the list: the API refuses the same photo twice. */
  added: string[]
  /** How many more photos fit, and how many the place takes in all. */
  room: number
  limit: number
  /** One photo (an attraction, a text) instead of several. */
  single?: boolean
  onPick: (files: MediaFile[]) => void
}

const GalleryPicker = dynamic(() => import('.'), {
  ssr: false,
  loading: () => <Skeleton role="status" aria-label="Loading the gallery" className="m-5 h-96 rounded-xl" />,
})

const PickerContext = createContext<((request: PickerRequest) => void) | null>(null)

/** Opens "Choose from gallery" in the nearest place; null for a role that may not open the gallery (AC-10). */
export const useGalleryPicker = () => useContext(PickerContext)

/** Every admin page has one (admin layout): on a page the picker opens as a dialog of its own. */
export const GalleryPickerProvider = ({ role, children }: { role: Role; children: ReactNode }) => {
  const [request, setRequest] = useState<PickerRequest | null>(null)
  const titleId = useId()
  if (!canSee(role, 'gallery')) return children
  const close = () => setRequest(null)
  return (
    <PickerContext value={setRequest}>
      {children}
      {request && (
        <Dialog open onOpenChange={close}>
          <DialogContent
            aria-labelledby={titleId}
            aria-describedby={undefined}
            showCloseButton={false}
            className={PICKER_DIALOG}
          >
            <DialogTitle className="sr-only">Choose from gallery</DialogTitle>
            <GalleryPicker request={request} titleId={titleId} onClose={close} />
          </DialogContent>
        </Dialog>
      )}
    </PickerContext>
  )
}

/**
 * A `DialogContent` whose place the picker takes (spec M9-04 Decisions), so no dialog opens on a dialog. What the dialog
 * showed stays mounted but hidden: Back, Escape or a press outside returns to it with nothing lost.
 */
export const PickerDialogContent = ({ children, className, ...props }: ComponentProps<typeof DialogContent>) => {
  const isAllowed = useGalleryPicker() !== null
  const [request, setRequest] = useState<PickerRequest | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const close = () => setRequest(null)

  const open = useCallback((next: PickerRequest) => {
    opener.current = document.activeElement as HTMLElement | null
    setRequest(next)
  }, [])
  useEffect(() => {
    if (!request) return
    return () => opener.current?.focus()
  }, [request])

  // The picker brings its own size, whatever the dialog's is.
  const shape = request ? PICKER_DIALOG : className

  const backInstead = (event: Event) => {
    if (!request) return
    event.preventDefault()
    close()
  }

  return (
    <DialogContent
      {...props}
      {...(request && { 'aria-labelledby': titleId })}
      showCloseButton={!request}
      onEscapeKeyDown={backInstead}
      onInteractOutside={backInstead}
      className={shape}
    >
      <PickerContext value={isAllowed ? open : null}>
        <div data-covered={request !== null} className="contents data-[covered=true]:hidden">
          {children}
        </div>
      </PickerContext>
      {request && <GalleryPicker request={request} titleId={titleId} onClose={close} />}
    </DialogContent>
  )
}
