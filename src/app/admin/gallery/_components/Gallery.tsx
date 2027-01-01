'use client'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import ContentResults, { type ContentTexts } from '@/app/admin/_components/ContentList/ContentResults'
import { useFileDrop } from '@/hooks/use-file-drop'
import { useGalleryList } from '@/hooks/use-gallery'
import { useGalleryUploads } from '@/hooks/use-gallery-uploads'
import { useLeaveGuard } from '@/hooks/use-leave-guard'
import { ADMIN_PAGE_LINK, canSee, type Role } from '@/lib/auth'
import { type ContentListState, setOpenIdInUrl } from '@/lib/content-list'
import { galleryChips, type GalleryChips } from '@/lib/gallery'
import { ImageIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useEffectEvent, useState } from 'react'

import FileCards from './FileCards'
import FileSheet from './FileSheet'
import GalleryFilters from './GalleryFilters'
import UploadButton from './UploadButton'
import UploadPanel, { DropOverlay } from './UploadPanel'

const TEXTS: ContentTexts = {
  loadError: 'We could not load the gallery',
  noMatch: 'No files match',
  noMatchHint: 'Try another word, or clear the filters.',
  none: 'No files yet',
  noneHint: 'Upload the first photos or videos. Photos added on a trip, hotel or destination page show here too.',
  noneIcon: <ImageIcon />,
}

/** "2 files are not in the gallery yet. Leaving stops them." */
const leavingText = (count: number) =>
  count === 1
    ? '1 file is not in the gallery yet. Leaving stops it.'
    : `${count} files are not in the gallery yet. Leaving stops them.`

type GalleryProps = { initial: ContentListState<GalleryChips>; role: Role; openId?: string | null }

/** `/admin/gallery` (spec M9-04 AC-1 to AC-4, mockup `m9-04`): uploads, the filters, the files and one open file. */
const Gallery = ({ initial, role, openId = null }: GalleryProps) => {
  const router = useRouter()
  const canHide = canSee(role, 'gallery-hiding')
  const gallery = useGalleryList(galleryChips(canHide), initial)
  const { state, update, list } = gallery
  const uploads = useGalleryUploads()
  const isDragging = useFileDrop(uploads.add, !uploads.notSetUp)
  const leaving = useLeaveGuard(uploads.isUploading, () => router.push(ADMIN_PAGE_LINK))
  const [open, setOpen] = useState(openId)
  const show = (id: string | null) => {
    setOpen(id)
    setOpenIdInUrl(id)
  }

  // The last file of the last page was hidden or removed: show the page before it once the sheet is closed.
  const answer = list.isPlaceholderData ? undefined : list.data
  const isPastEnd = !open && answer?.data.length === 0 && answer.meta.total > 0
  const toLastPage = useEffectEvent(() => {
    if (answer) update({ ...state, page: Math.ceil(answer.meta.total / answer.meta.pageSize) }, 'replace')
  })
  useEffect(() => {
    if (isPastEnd) toLastPage()
  }, [isPastEnd])

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-h2">Gallery</h1>
          <p className="mt-2 text-muted-foreground">Every photo and video of the website, newest first.</p>
        </div>
        <UploadButton disabled={uploads.notSetUp} onPick={uploads.add} />
      </div>
      <p id="upload-rules" className="mt-2 text-sm text-muted-foreground">
        Upload JPG, PNG or WebP up to 5 MB, or MP4 up to 50 MB.
        <span className="hidden lg:inline"> You can also drag files onto this page.</span>
      </p>
      <UploadPanel uploads={uploads} />
      <div className="mt-6 rounded-2xl border bg-card text-card-foreground shadow-sm">
        <GalleryFilters state={state} canHide={canHide} onChange={update} />
        <ContentResults
          content={gallery}
          texts={TEXTS}
          canEdit
          emptyAction={<UploadButton variant="outline" disabled={uploads.notSetUp} onPick={uploads.add} />}
        >
          {(rows) => <FileCards {...rows} onOpen={show} />}
        </ContentResults>
      </div>
      {isDragging && <DropOverlay />}
      {open && <FileSheet key={open} id={open} role={role} onClose={() => show(null)} />}
      <ConfirmDialog
        open={leaving.isAsking}
        onOpenChange={leaving.stay}
        title="Leave while files upload?"
        description={leavingText(uploads.openCount)}
        cancelLabel="Stay"
        confirmLabel="Leave"
        destructive
        onConfirm={leaving.confirm}
      />
    </>
  )
}

export default Gallery
