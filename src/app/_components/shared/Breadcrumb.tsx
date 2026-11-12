import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { Fragment } from 'react'

export type BreadcrumbItem = { name: string; link?: string }

/** The breadcrumb on navy page bands (mockups m1-10 and m1-11): earlier pages are links, the last is the current page. */
const Breadcrumb = ({ items }: { items: BreadcrumbItem[] }) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex flex-wrap items-center gap-1 text-sm font-semibold text-inverse-foreground/85">
      {items.map((item, index) => (
        <Fragment key={item.name}>
          {index > 0 && (
            <li aria-hidden="true">
              <ChevronRight className="size-4" />
            </li>
          )}
          <li>
            {item.link && (
              <Link href={item.link} className="inline-flex min-h-11 items-center hover:underline">
                {item.name}
              </Link>
            )}
            {!item.link && (
              <span aria-current="page" className="inline-flex min-h-11 items-center">
                {item.name}
              </span>
            )}
          </li>
        </Fragment>
      ))}
    </ol>
  </nav>
)

export default Breadcrumb
