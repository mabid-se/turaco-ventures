import Link from 'next/link'

import { MAIN_NAV_ITEMS } from '@/lib/constants'
import { isActiveLink } from '@/lib/utils'

/** Desktop navigation (spec M0-04 AC-2). The current section is underlined in amber through aria-current. */
export function MainNav({ currentPath }: { currentPath: string }) {
  return (
    <nav aria-label="Main" className="ml-auto hidden lg:block">
      <ul className="flex items-center gap-1 text-sm font-semibold">
        {MAIN_NAV_ITEMS.map((item) => (
          <li key={item.link}>
            <Link
              href={item.link}
              aria-current={isActiveLink(currentPath, item.link) ? 'page' : undefined}
              className="inline-flex min-h-11 items-center px-3 decoration-primary decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline"
            >
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
