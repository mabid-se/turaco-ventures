import { cn, isAllowedImageUrl } from '@/lib/utils'
import { Mountain } from 'lucide-react'
import Image from 'next/image'

type RemotePhotoProps = {
  /** A photo URL from the API, or null when the item has no photo yet. */
  src: string | null
  alt: string
  /** The next/image sizes hint, for example "(min-width: 1024px) 25vw, 100vw". */
  sizes: string
  className?: string
}

/**
 * An API photo that fills its positioned parent (spec M1-01 Decision 2). Only hosts in IMAGE_HOSTS reach next/image,
 * so a missing photo or an unknown host shows a neutral block instead of a broken image or a config error.
 */
const RemotePhoto = ({ src, alt, sizes, className }: RemotePhotoProps) => {
  if (!isAllowedImageUrl(src)) {
    return (
      <span
        data-slot="photo-placeholder"
        className={cn('absolute inset-0 grid place-items-center bg-muted text-muted-foreground', className)}
      >
        <Mountain className="size-10" aria-hidden="true" />
      </span>
    )
  }
  return <Image src={src} alt={alt} fill sizes={sizes} className={cn('object-cover', className)} />
}

export default RemotePhoto
