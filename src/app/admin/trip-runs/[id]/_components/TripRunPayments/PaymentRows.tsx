'use client'

import MoneyText from '@/app/_components/shared/MoneyText'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/app/_components/ui/table'
import { formatDate } from '@/lib/format/formatDate'
import { type Payment, PAYMENT_METHOD_NAMES } from '@/lib/payments'

import PaymentMenu, { type PaymentActions } from './PaymentMenu'

const CAPTION = 'Payments, newest first'
const COLUMNS = ['Paid on', 'Method', 'Reference', 'Received by'] as const

const Reference = ({ payment }: { payment: Payment }) => (
  <>{payment.reference ?? <span className="text-muted-foreground">None</span>}</>
)

/**
 * The run's payments, newest first (spec M6-05 AC-3, mockup `m6-02`): a table from 1024 px, a card each below it,
 * each with its menu.
 */
const PaymentRows = ({ payments, ...actions }: { payments: Payment[] } & PaymentActions) => (
  <>
    <div className="hidden lg:block">
      <Table>
        <TableCaption className="sr-only">{CAPTION}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Receipt</TableHead>
            {COLUMNS.map((column) => (
              <TableHead key={column} scope="col">
                {column}
              </TableHead>
            ))}
            <TableHead scope="col" className="text-right">
              Amount
            </TableHead>
            <TableHead scope="col" className="text-right">
              <span className="sr-only">Actions</span>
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
              <TableCell>{PAYMENT_METHOD_NAMES[payment.method]}</TableCell>
              <TableCell className="tabular-nums">
                <Reference payment={payment} />
              </TableCell>
              <TableCell>{payment.receivedBy.name}</TableCell>
              <TableCell className="text-right font-semibold">
                <MoneyText amount={payment.amount} />
              </TableCell>
              <TableCell className="text-right">
                <PaymentMenu payment={payment} {...actions} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    <ul aria-label={CAPTION} className="divide-y lg:hidden">
      {payments.map((payment) => (
        <li key={payment.id} className="flex items-start gap-3 px-4 py-4">
          <div className="min-w-0 flex-1">
            <p className="font-semibold tabular-nums">{payment.receiptNumber}</p>
            <p className="text-sm text-muted-foreground">
              {formatDate(payment.paidAt)} · {PAYMENT_METHOD_NAMES[payment.method]}
            </p>
            <p className="text-sm text-muted-foreground">
              Reference: <Reference payment={payment} /> · {payment.receivedBy.name}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <MoneyText amount={payment.amount} className="pr-1 font-semibold" />
            <PaymentMenu payment={payment} {...actions} />
          </div>
        </li>
      ))}
    </ul>
  </>
)

export default PaymentRows
