'use client'

import { useVisitReport } from '@/hooks/use-visit-report'
import { usePathname } from 'next/navigation'

/** Reports each new visit from any page of the site (spec M7-08 AC-6 to AC-9); it shows nothing. */
const VisitReporter = () => {
  useVisitReport(usePathname())
  return null
}

export default VisitReporter
