'use client'

import { Download } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/app/_components/ui/button'
import { useTripRunsReportCsv } from '@/hooks/use-reports'
import { type ReportRange, reportCsvName } from '@/lib/reports'

/** Spec M6-06 AC-10: the API's CSV of the range; busy while it downloads, so one press asks once. */
const DownloadCsv = ({ range }: { range: ReportRange }) => {
  const csv = useTripRunsReportCsv()

  const download = () => {
    const name = reportCsvName(range)
    toast(`Downloading ${name}`, { id: name, description: 'One line per run and a Total line; it opens in Excel.' })
    csv.mutate(range, {
      onError: () =>
        toast.error('We could not download the CSV', { id: name, description: 'Please try again in a minute.' }),
    })
  }

  return (
    <Button type="button" variant="outline" disabled={csv.isPending} aria-busy={csv.isPending} onClick={download}>
      <Download aria-hidden="true" />
      Download CSV
    </Button>
  )
}

export default DownloadCsv
