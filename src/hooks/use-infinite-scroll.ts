import { useEffect, useRef } from 'react'

/**
 * Calls `onReach` when the sentinel element comes near the viewport (spec M1-04 AC-3: infinite scroll). The observer
 * is set up again when `key` changes (more cards were added), so a sentinel that stays in view asks again. Without
 * IntersectionObserver nothing happens and the "Show more trips" button still works.
 */
export function useInfiniteScroll<Element extends HTMLElement>(
  onReach: () => void,
  { enabled, key }: { enabled: boolean; key: number },
) {
  const sentinel = useRef<Element>(null)
  const latest = useRef(onReach)

  useEffect(() => {
    latest.current = onReach
  })

  useEffect(() => {
    const node = sentinel.current
    if (!enabled || !node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) latest.current()
      },
      { rootMargin: '0px 0px 600px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [enabled, key])

  return sentinel
}
