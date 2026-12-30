import { useEffect, useRef } from 'react'

type ViewTitleProps = {
  children: string
  /** The view changed on this page, so the title takes the focus and is read out. */
  hasMoved: boolean
}

/** The heading of the cards, a new version or an edited one (mockup `m9-01`). */
const ViewTitle = ({ children, hasMoved }: ViewTitleProps) => {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (hasMoved) title.current?.focus()
  }, [hasMoved])

  return (
    <h1 ref={title} tabIndex={-1} className="scroll-mt-24 text-h2 outline-none">
      {children}
    </h1>
  )
}

export default ViewTitle
