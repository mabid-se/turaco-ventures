import PageNotFound from '@/app/(public)/_components/PageNotFound'
import PublicLayout from '@/app/(public)/layout'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

// Only the root not-found page sets the 404's metadata in Next 16. Next adds noindex to a 404 by itself; it is set
// here too, so the page never depends on that (spec M7-04 AC-2).
export const metadata: Metadata = { title: `Page not found | ${SITE_NAME}`, robots: { index: false, follow: false } }

/**
 * Any address no page matches, and `notFound()` from a page without its own message (spec M7-04 AC-1). Next draws it
 * inside the root layout only, so it brings the public layout itself: header, footer, WhatsApp button and the quote
 * dialog. `/admin` has its own (AC-3).
 */
const NotFound = () => (
  <PublicLayout>
    <PageNotFound />
  </PublicLayout>
)

export default NotFound
