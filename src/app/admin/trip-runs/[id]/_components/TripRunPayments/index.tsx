'use client'

import { Banknote, Plus, SearchX } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { usePaymentReceipt, useTripRunPayments } from '@/hooks/use-payments'
import { canSee, type Role } from '@/lib/auth'
import type { Payment } from '@/lib/payments'
import type { TripRun } from '@/lib/trip-runs'
import { countLabel } from '@/lib/utils'

import ArchivePayment from './ArchivePayment'
import EditPayment from './EditPayment'
import PaymentRows from './PaymentRows'
import PaymentTotals from './PaymentTotals'
import PaymentWhatsapp from './PaymentWhatsapp'
import RecordPayment from './RecordPayment'

const Loading = () => (
  <section aria-label="Loading the payments" aria-busy="true" className="grid gap-4">
    <div className="grid gap-4 sm:grid-cols-3">
      {[1, 2, 3].map((card) => (
        <Skeleton key={card} className="h-32 rounded-2xl" />
      ))}
    </div>
    <Skeleton className="h-48 rounded-2xl" />
  </section>
)

const RecordButton = ({ onClick }: { onClick: () => void }) => (
  <Button type="button" onClick={onClick}>
    <Plus aria-hidden="true" />
    Record payment
  </Button>
)

type TripRunPaymentsProps = { run: TripRun; role: Role; page: number; onPageChange: (page: number) => void }

/**
 * The Payments tab (spec M6-05, mockup `m6-02`): the run's totals and payments, newest first, each receipt's PDF and
 * WhatsApp text, and for the super admin and accounts Record payment, Edit and Archive.
 */
const TripRunPayments = ({ run, role, page, onPageChange }: TripRunPaymentsProps) => {
  const payments = useTripRunPayments(run.id, page)
  const receipt = usePaymentReceipt()
  const [recording, setRecording] = useState(false)
  const [editing, setEditing] = useState<Payment | null>(null)
  const [archiving, setArchiving] = useState<Payment | null>(null)
  const [texting, setTexting] = useState<Payment | null>(null)
  const keepsBooks = canSee(role, 'payment-books')

  // AC-9: the toast says what is coming; a failure takes its place.
  const download = (payment: Payment) => {
    const id = `receipt-${payment.id}`
    toast(`Downloading ${payment.receiptNumber}.pdf`, {
      id,
      description: 'The receipt shows the trip, the amount, paid so far and the balance due.',
    })
    receipt.mutate(payment, {
      onError: () =>
        toast.error('We could not download the receipt', { id, description: 'Please try again in a minute.' }),
    })
  }
  const openText = (payment: Payment) => {
    setRecording(false)
    setTexting(payment)
  }

  if (payments.status === 'loading') return <Loading />
  if (payments.status === 'not-found') {
    return (
      <EmptyState
        icon={<SearchX />}
        title="Trip run not found"
        description="It may have been archived, or the link is wrong."
      />
    )
  }
  if (payments.status === 'error') {
    return (
      <ErrorState
        title="We could not load the payments"
        message="We could not reach the server. Please try again in a minute."
        onRetry={payments.retry}
      />
    )
  }

  const { data, meta, totals } = payments.page
  const record = keepsBooks && <RecordButton onClick={() => setRecording(true)} />
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          <strong className="font-semibold text-foreground">{countLabel(meta.total, 'payment')}</strong> · newest first
        </p>
        {record}
      </div>
      <div className="mt-4">
        <PaymentTotals totals={totals} count={meta.total} quotationNumber={run.quotation?.number ?? null} />
      </div>
      <div className="mt-4 rounded-2xl border bg-card text-card-foreground shadow-sm">
        {data.length === 0 && (
          <EmptyState
            icon={<Banknote />}
            title="No payments yet"
            description="Record each payment from the customer. Each gets a receipt number, a PDF receipt and a WhatsApp text."
            action={record || undefined}
          />
        )}
        {data.length > 0 && (
          <>
            <PaymentRows
              payments={data}
              onDownload={download}
              onWhatsapp={setTexting}
              {...(keepsBooks && { onEdit: setEditing, onArchive: setArchiving })}
            />
            <ListPages
              page={meta.page}
              pageCount={Math.ceil(meta.total / meta.pageSize)}
              pageSize={meta.pageSize}
              total={meta.total}
              isPaging={payments.isPaging}
              onPageChange={onPageChange}
            />
            <p className="border-t px-4 py-3 text-sm text-muted-foreground">
              Each receipt number is given once and never changes, even when the payment is edited or archived.
            </p>
          </>
        )}
      </div>
      <RecordPayment
        run={run}
        open={recording}
        onClose={() => setRecording(false)}
        totals={totals}
        isRefreshing={payments.isRefreshing}
        onDownload={download}
        onWhatsapp={openText}
      />
      <EditPayment runId={run.id} payment={editing} onClose={() => setEditing(null)} />
      <ArchivePayment runId={run.id} payment={archiving} onClose={() => setArchiving(null)} />
      <PaymentWhatsapp payment={texting} customerName={run.customerName} onClose={() => setTexting(null)} />
    </>
  )
}

export default TripRunPayments
