import Image from 'next/image'

import { initialsOf } from '@/lib/utils'

type PersonAvatarProps = {
  person: { name: string; image: string | null }
  /** xs in lists (trip run staff), sm by default, md in headers. */
  size?: 'xs' | 'sm' | 'md'
}

/**
 * The person's photo (their Google or Facebook picture, API M2-14), or their initials. The photo is small and from
 * outside hosts, so it is shown as it is (`unoptimized`); the name next to it says who it is, so the image is silent.
 */
const PersonAvatar = ({ person, size = 'sm' }: PersonAvatarProps) => {
  if (person.image) {
    return (
      <Image
        src={person.image}
        alt=""
        width={40}
        height={40}
        unoptimized
        data-size={size}
        className="size-9 shrink-0 rounded-full object-cover data-[size=md]:size-10 data-[size=xs]:size-8"
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      data-size={size}
      className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground data-[size=md]:size-10 data-[size=md]:text-sm data-[size=xs]:size-8"
    >
      {initialsOf(person.name)}
    </span>
  )
}

export default PersonAvatar
