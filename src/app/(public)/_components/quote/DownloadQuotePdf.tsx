'use client'

import { Button } from '@/app/_components/ui/button'
import { useMyQuotePdf } from '@/hooks/use-my-quotes'
import { Download } from 'lucide-react'
import { toast } from 'sonner'

const showFailure = () => toast.error('We could not download the PDF', { description: 'Please try again in a minute.' })

/**
 * "Download PDF" on the account's quote page (spec M5-02 AC-6): off and "Downloading…" while the one request runs; the
 * file is saved as `QT-2026-0031.pdf`. A failure shows a toast.
 */
const DownloadQuotePdf = ({ id, number }: { id: string; number: string }) => {
  const pdf = useMyQuotePdf(id, number)
  const label = pdf.isPending ? 'Downloading…' : 'Download PDF'
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={pdf.isPending}
      onClick={() => pdf.mutate(undefined, { onError: showFailure })}
    >
      <Download aria-hidden="true" />
      {label}
    </Button>
  )
}

export default DownloadQuotePdf
