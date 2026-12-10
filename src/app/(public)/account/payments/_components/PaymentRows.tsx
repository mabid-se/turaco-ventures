import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/app/_components/ui/table'
import type { MyPayment } from '@/hooks/use-my-payments'
import { myQuoteLink, PAYMENT_METHOD_NAMES } from '@/lib/account'
import { formatDate } from '@/lib/format/formatDate'
import { formatPKR } from '@/lib/format/formatPKR'
import Link from 'next/link'

import ReceiptButton from './ReceiptButton'

const COLUMNS = ['Receipt', 'Paid on', 'For', 'Method', 'Reference'] as const
const QUOTE_LINK = 'inline-flex min-h-11 items-center font-semibold tabular-nums underline-offset-4 hover:underline'

/** The quotation the payment was for, as a link; the trip title when it has none (spec M5-04 AC-2). */
const PaidFor = ({ payment }: { payment: MyPayment }) => {
  if (!payment.quotationId || !payment.quotationNumber) return <>{payment.tripTitle}</>
  return (
    <Link href={myQuoteLink(payment.quotationId)} className={QUOTE_LINK}>
      {payment.quotationNumber}
    </Link>
  )
}

/** "Mobile wallet · JC-552190", or the method alone without a reference (AC-3). */
const methodLine = (payment: MyPayment) =>
  [PAYMENT_METHOD_NAMES[payment.method], payment.reference].filter(Boolean).join(' · ')

/**
 * The customer's payments (spec M5-04 AC-1 to AC-4, mockup `m5-05`): a table from 1024 px, a card each below it, with
 * a receipt button per payment.
 */
const PaymentRows = ({ payments }: { payments: MyPayment[] }) => (
  <>
    <div className="hidden overflow-hidden rounded-2xl border bg-card shadow-sm lg:block">
      <Table>
        <TableCaption className="sr-only">Your payments</TableCaption>
        <TableHeader>
          <TableRow>
            {COLUMNS.map((column) => (
              <TableHead key={column} scope="col">
                {column}
              </TableHead>
            ))}
            <TableHead scope="col" className="text-right">
              Amount
            </TableHead>
            <TableHead scope="col" className="text-right">
              <span className="sr-only">Receipt PDF</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableHead scope="row" className="font-semibold tabular-nums">
                {payment.receiptNumber}
              </TableHead>
              <TableCell>{formatDate(payment.paidAt)}</TableCell>
              <TableCell>
                <PaidFor payment={payment} />
              </TableCell>
              <TableCell>{PAYMENT_METHOD_NAMES[payment.method]}</TableCell>
              <TableCell className="tabular-nums">
                {payment.reference ?? <span className="text-muted-foreground">None</span>}
              </TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatPKR(payment.amount)}</TableCell>
              <TableCell className="text-right">
                <ReceiptButton payment={payment} compact />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    <ul aria-label="Your payments" className="grid grid-cols-1 gap-3 lg:hidden">
      {payments.map((payment) => (
        <li key={payment.id} className="rounded-2xl border bg-card p-4 text-card-foreground shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold tabular-nums">{payment.receiptNumber}</p>
              <p className="text-sm text-muted-foreground">{formatDate(payment.paidAt)}</p>
            </div>
            <p className="font-heading text-xl font-bold tabular-nums">{formatPKR(payment.amount)}</p>
          </div>
          <p className="mt-2 text-sm">
            For <PaidFor payment={payment} />
          </p>
          <p className="text-sm text-muted-foreground">{methodLine(payment)}</p>
          <ReceiptButton payment={payment} />
        </li>
      ))}
    </ul>
  </>
)

export default PaymentRows
